/**
 * analytics 域 · 服务端直连 GSC / Bing API 的运营指标聚合。
 * 凭据只在本模块读取，不进前端、不进日志、不进仓库（BOUNDARIES：CSP connect-src 'self'）。
 * OAuth2 采用 Node crypto 手写 service account RS256 JWT，不引入新依赖。
 */
import "server-only";

import { createSign } from "node:crypto";
import { readFile } from "node:fs/promises";
import { seoRequest, SeoHttpError } from "@/lib/platform";
import { getDashboardMetrics } from "./service";
import { getProductAdminMetrics } from "./aggregates";
import { getRecentErrors } from "./errors";
import type { SeoWindow } from "./seo-types";

const GSC_SITE = "sc-domain:soloclientlab.com";
const GSC_BASE = "https://www.googleapis.com/webmasters/v3";
const GSC_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GSC_SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";
const BING_SITE = "https://soloclientlab.com/";
const BING_BASE = "https://ssl.bing.com/webmaster/api.svc/json";
const TIMEOUT_MS = 30_000;

type ServiceAccount = {
  client_email: string;
  private_key: string;
  token_uri?: string;
};

type GscRow = {
  keys: string[];
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
};

type BingTrafficRow = {
  Date: string;
  Clicks: number;
  Impressions: number;
};

type BingQueryRow = {
  Query: string;
  Date: string;
  Clicks: number;
  Impressions: number;
  AvgImpressionPosition?: number;
};

let tokenCache: { accessToken: string; expiresAt: number } | null = null;

function base64url(input: string | Buffer) {
  return Buffer.from(input).toString("base64url");
}

async function loadServiceAccount(): Promise<ServiceAccount> {
  const inline = process.env.GSC_SERVICE_ACCOUNT_JSON?.trim();
  if (inline) {
    const parsed = JSON.parse(inline) as ServiceAccount;
    if (!parsed.client_email || !parsed.private_key) throw new Error("GSC_SERVICE_ACCOUNT_JSON 缺少 client_email 或 private_key");
    return parsed;
  }
  const keyPath = process.env.GSC_SERVICE_ACCOUNT_KEY_PATH?.trim();
  if (keyPath) {
    const parsed = JSON.parse(await readFile(keyPath, "utf8")) as ServiceAccount;
    if (!parsed.client_email || !parsed.private_key) throw new Error("GSC service account 文件缺少 client_email 或 private_key");
    return parsed;
  }
  throw new Error("GSC 凭据未配置：需要 GSC_SERVICE_ACCOUNT_JSON（运行时注入）或 GSC_SERVICE_ACCOUNT_KEY_PATH");
}

async function getGscAccessToken(): Promise<string> {
  if (tokenCache && tokenCache.expiresAt > Date.now() + 60_000) {
    return tokenCache.accessToken;
  }
  const account = await loadServiceAccount();
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = base64url(JSON.stringify({
    iss: account.client_email,
    scope: GSC_SCOPE,
    aud: account.token_uri ?? GSC_TOKEN_URL,
    iat: now,
    exp: now + 3600
  }));
  const signature = createSign("RSA-SHA256").update(`${header}.${claims}`).sign(account.private_key, "base64url");
  const assertion = `${header}.${claims}.${signature}`;
  const body = new URLSearchParams({
    grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
    assertion
  }).toString();

  const response = await seoRequest({
    url: account.token_uri ?? GSC_TOKEN_URL,
    method: "POST",
    body,
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    proxyUrl: process.env.GSC_PROXY_URL,
    timeoutMs: TIMEOUT_MS
  });
  if (response.status !== 200) {
    throw new SeoHttpError(response.status, `GSC OAuth token ${response.status}: ${response.body.slice(0, 200)}`);
  }
  const payload = JSON.parse(response.body) as { access_token?: string; expires_in?: number };
  if (!payload.access_token) throw new Error("GSC OAuth 响应缺少 access_token");
  tokenCache = {
    accessToken: payload.access_token,
    expiresAt: Date.now() + (payload.expires_in ?? 3600) * 1000
  };
  return payload.access_token;
}

function aggregateGsc(rows: GscRow[], dimension: "query" | "page") {
  const clicks = rows.reduce((sum, row) => sum + (row.clicks ?? 0), 0);
  const impressions = rows.reduce((sum, row) => sum + (row.impressions ?? 0), 0);
  const ctr = impressions ? Math.round((clicks / impressions) * 10000) / 100 : 0;
  const position = impressions
    ? Math.round((rows.reduce((sum, row) => sum + (row.position ?? 0) * (row.impressions ?? 0), 0) / impressions) * 10) / 10
    : null;
  const top = rows.slice(0, 10).map((row) => ({
    [dimension]: row.keys[0],
    clicks: row.clicks ?? 0,
    impressions: row.impressions ?? 0
  }));
  return { clicks, impressions, ctr, position, ...(dimension === "query" ? { top_queries: top } : { top_pages: top }) };
}

async function fetchGscWindow(accessToken: string, start: string, end: string) {
  const url = `${GSC_BASE}/sites/${encodeURIComponent(GSC_SITE)}/searchAnalytics/query`;
  const query = async (dimensions: string[]): Promise<GscRow[]> => {
    const response = await seoRequest({
      url,
      method: "POST",
      body: JSON.stringify({ startDate: start, endDate: end, dimensions, rowLimit: 25 }),
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json"
      },
      proxyUrl: process.env.GSC_PROXY_URL,
      timeoutMs: TIMEOUT_MS
    });
    if (response.status !== 200) {
      throw new SeoHttpError(response.status, `searchAnalytics ${response.status}: ${response.body.slice(0, 200)}`);
    }
    return (JSON.parse(response.body).rows ?? []) as GscRow[];
  };

  const [queryRows, pageRows] = await Promise.all([query(["query"]), query(["page"])]);
  return {
    period: [start, end],
    queries: aggregateGsc(queryRows, "query"),
    pages: aggregateGsc(pageRows, "page")
  };
}

async function collectGsc(days: number) {
  const accessToken = await getGscAccessToken();
  const today = new Date();
  const iso = (offset: number) => {
    const d = new Date(today);
    d.setUTCDate(d.getUTCDate() - offset);
    return d.toISOString().slice(0, 10);
  };
  const lastKey = `last_${days}d`;
  const prevKey = `prev_${days}d`;
  const [last, prev] = await Promise.all([
    fetchGscWindow(accessToken, iso(days), iso(0)),
    fetchGscWindow(accessToken, iso(days * 2), iso(days))
  ]);
  if (!last.queries.clicks && !last.queries.impressions && !last.pages.impressions) {
    throw new Error(`HTTP 200 但 ${lastKey} rows 为空：查 windows.*.days，HTTP 200 ≠ 数据正常`);
  }
  return {
    site: GSC_SITE,
    windows: { [lastKey]: last, [prevKey]: prev }
  };
}

function parseMsDate(value?: string): string | null {
  const match = /\/Date\((\d+)([+-]\d{4})?\)\//.exec(value ?? "");
  if (!match) return null;
  return new Date(Number(match[1])).toISOString().slice(0, 10);
}

function bingGet(endpoint: string, params: Record<string, string>, apiKey: string) {
  const url = new URL(`${BING_BASE}/${endpoint}`);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  url.searchParams.set("apikey", apiKey);
  return seoRequest({
    url: url.toString(),
    proxyUrl: process.env.BING_PROXY_URL || undefined,
    timeoutMs: TIMEOUT_MS
  });
}

async function collectBing(days: number) {
  const apiKey = process.env.BING_WEBMASTER_API_KEY?.trim();
  if (!apiKey) throw new Error("BING_WEBMASTER_API_KEY 未配置");

  const iso = (offset: number) => {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - offset);
    return d.toISOString().slice(0, 10);
  };
  const [trafficRes, queryRes] = await Promise.all([
    bingGet("GetRankAndTrafficStats", {
      siteUrl: BING_SITE,
      startDate: iso(60),
      endDate: iso(0)
    }, apiKey),
    bingGet("GetQueryStats", {
      siteUrl: BING_SITE,
      startDate: iso(56),
      endDate: iso(0)
    }, apiKey)
  ]);
  if (trafficRes.status !== 200) {
    throw new SeoHttpError(trafficRes.status, `GetRankAndTrafficStats ${trafficRes.status}: ${trafficRes.body.slice(0, 200)}`);
  }
  if (queryRes.status !== 200) {
    throw new SeoHttpError(queryRes.status, `GetQueryStats ${queryRes.status}: ${queryRes.body.slice(0, 200)}`);
  }

  const traffic = (JSON.parse(trafficRes.body).d ?? []) as BingTrafficRow[];
  const queryRows = (JSON.parse(queryRes.body).d ?? []) as BingQueryRow[];
  const windowOf = (start: string, end: string) => {
    const daysRows = traffic
      .map((row) => ({ date: parseMsDate(row.Date), clicks: row.Clicks ?? 0, impressions: row.Impressions ?? 0 }))
      .filter((row): row is { date: string; clicks: number; impressions: number } => row.date !== null && row.date >= start && row.date <= end)
      .sort((a, b) => a.date.localeCompare(b.date));
    return {
      period: [start, end],
      clicks: daysRows.reduce((sum, row) => sum + row.clicks, 0),
      impressions: daysRows.reduce((sum, row) => sum + row.impressions, 0),
      days: daysRows
    };
  };
  const lastKey = `last_${days}d`;
  const prevKey = `prev_${days}d`;
  const last = windowOf(iso(days), iso(0));
  const prev = windowOf(iso(days * 2), iso(days));
  if (!last.days.length && !prev.days.length) {
    throw new Error(`HTTP 200 但 ${lastKey} days 为空：查 windows.*.days，HTTP 200 ≠ 数据正常`);
  }

  const qStart = iso(28);
  const qEnd = iso(0);
  const queries28d = queryRows
    .map((row) => ({
      query: row.Query,
      date: parseMsDate(row.Date),
      clicks: row.Clicks ?? 0,
      impressions: row.Impressions ?? 0,
      avg_impression_position: row.AvgImpressionPosition ?? null
    }))
    .filter((row): row is typeof row & { date: string } => row.date !== null && row.date >= qStart && row.date <= qEnd)
    .sort((a, b) => b.date.localeCompare(a.date));

  return {
    site: BING_SITE,
    windows: { [lastKey]: last, [prevKey]: prev },
    queries_28d: queries28d
  };
}

function classifyError(error: unknown) {
  if (error instanceof SeoHttpError) {
    if (error.status === 401 || error.status === 403) {
      return `${error.status} 凭据失效或域属性未授权；检查 service account 已加入 ${GSC_SITE}`;
    }
    if (error.status === 429) return "429 API 配额超限，请稍后重试";
    if (error.status === 502 || error.status === 504) return `${error.status} 服务端出网或代理不可达`;
  }
  return error instanceof Error ? error.message : "未知错误";
}

export type SeoMetricsPayload = Awaited<ReturnType<typeof getSeoMetrics>>;

export async function getSeoMetrics(window: SeoWindow = "7d") {
  const days = window === "28d" ? 28 : 7;
  const [gscResult, bingResult, internalResult] = await Promise.allSettled([
    collectGsc(days),
    collectBing(days),
    Promise.all([getDashboardMetrics(), getProductAdminMetrics(), getRecentErrors(20)])
  ]);

  const gscOk = gscResult.status === "fulfilled";
  const bingOk = bingResult.status === "fulfilled";
  const internalOk = internalResult.status === "fulfilled";

  return {
    window,
    collected_at: new Date().toISOString(),
    gsc: gscOk ? gscResult.value : { site: GSC_SITE, windows: {} },
    bing: bingOk ? bingResult.value : { site: BING_SITE, windows: {}, queries_28d: [] },
    internal: internalOk
      ? { dashboard: internalResult.value[0], product: internalResult.value[1], errors: internalResult.value[2] }
      : {},
    sources: {
      gsc: gscOk ? "ok" : "BLOCKED",
      bing: bingOk ? "ok" : "BLOCKED",
      internal: internalOk ? "ok" : "BLOCKED"
    },
    errors: {
      gsc: gscOk ? null : classifyError(gscResult.reason),
      bing: bingOk ? null : classifyError(bingResult.reason),
      internal: internalOk ? null : classifyError(internalResult.reason)
    }
  };
}
