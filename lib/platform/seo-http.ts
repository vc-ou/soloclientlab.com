/**
 * 服务端出网 HTTP 客户端（仅用于 GSC / Bing API 直连）。
 * 只使用显式配置的代理 URL，忽略环境注入的 HTTP_PROXY（对应脚本 trust_env=false 的坑）。
 */
import "server-only";

import http from "node:http";
import https from "node:https";
import tls from "node:tls";

export type SeoHttpResponse = {
  status: number;
  body: string;
};

export class SeoHttpError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
    this.name = "SeoHttpError";
  }
}

function parseProxy(proxyUrl: string): URL {
  const url = new URL(proxyUrl);
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("Unsupported proxy protocol");
  }
  return url;
}

function connectViaProxy(target: URL, proxyUrl: string, timeoutMs: number): Promise<tls.TLSSocket> {
  const proxy = parseProxy(proxyUrl);
  const targetHost = target.hostname;
  const targetPort = Number(target.port || 443);

  return new Promise((resolve, reject) => {
    const connectReq = http.request({
      host: proxy.hostname,
      port: Number(proxy.port || 80),
      method: "CONNECT",
      path: `${targetHost}:${targetPort}`,
      headers: { Host: `${targetHost}:${targetPort}` },
      timeout: timeoutMs
    });

    connectReq.once("connect", (res, socket) => {
      if (res.statusCode !== 200) {
        socket.destroy();
        reject(new SeoHttpError(502, `Proxy CONNECT ${res.statusCode}`));
        return;
      }
      const secure = tls.connect({
        socket,
        servername: targetHost,
        rejectUnauthorized: true
      });
      secure.setTimeout(timeoutMs, () => secure.destroy(new SeoHttpError(504, "TLS timeout")));
      secure.once("secureConnect", () => resolve(secure));
      secure.once("error", reject);
    });
    connectReq.once("timeout", () => connectReq.destroy(new SeoHttpError(504, "Proxy CONNECT timeout")));
    connectReq.once("error", reject);
    connectReq.end();
  });
}

/** 本地备选代理端口（§7.4；仅开发环境兜底，生产环境必须显式配置出网）。 */
const LOCAL_FALLBACK_PROXIES = [
  "http://127.0.0.1:10808",
  "http://127.0.0.1:10809"
];

async function connectWithProxyFallback(target: URL, proxyUrl: string, timeoutMs: number): Promise<tls.TLSSocket> {
  const candidates = process.env.NODE_ENV === "production"
    ? [proxyUrl]
    : [proxyUrl, ...LOCAL_FALLBACK_PROXIES.filter((item) => item !== proxyUrl)];
  let lastError: unknown;
  for (const candidate of candidates) {
    try {
      return await connectViaProxy(target, candidate, timeoutMs);
    } catch (error) {
      lastError = error;
    }
  }
  throw new SeoHttpError(502, `代理不可达（已尝试 ${candidates.length} 个）：${lastError instanceof Error ? lastError.message : "unknown"}`);
}

export async function seoRequest(options: {
  url: string;
  method?: "GET" | "POST";
  body?: string;
  headers?: Record<string, string>;
  proxyUrl?: string;
  timeoutMs?: number;
}): Promise<SeoHttpResponse> {
  const target = new URL(options.url);
  const timeoutMs = options.timeoutMs ?? 30_000;
  const proxyUrl = options.proxyUrl?.trim() || undefined;

  if (target.protocol !== "https:") {
    throw new SeoHttpError(502, "Only HTTPS targets are allowed");
  }

  const socket = proxyUrl ? await connectWithProxyFallback(target, proxyUrl, timeoutMs) : undefined;

  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: target.hostname,
        port: Number(target.port || 443),
        path: `${target.pathname}${target.search}`,
        method: options.method ?? "GET",
        headers: options.headers ?? {},
        ...(socket ? { createConnection: () => socket } : {}),
        timeout: timeoutMs
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on("data", (chunk: Buffer) => chunks.push(chunk));
        res.on("end", () => {
          resolve({ status: res.statusCode ?? 0, body: Buffer.concat(chunks).toString("utf8") });
        });
      }
    );

    req.once("timeout", () => req.destroy(new SeoHttpError(504, "Upstream timeout")));
    req.once("error", reject);
    if (options.body) req.write(options.body);
    req.end();
  });
}
