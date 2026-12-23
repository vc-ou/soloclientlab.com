"use client";

import { useCallback, useEffect, useState } from "react";
import type { SeoSource, SeoWindow } from "@/lib/domains/analytics";

type GscAggregate = {
  clicks: number;
  impressions: number;
  ctr: number;
  position: number | null;
  top_queries?: Array<{ query: string; clicks: number; impressions: number }>;
  top_pages?: Array<{ page: string; clicks: number; impressions: number }>;
};

type GscWindow = {
  period: string[];
  queries: GscAggregate;
  pages: GscAggregate;
};

type BingWindow = {
  period: string[];
  clicks: number;
  impressions: number;
  days: Array<{ date: string; clicks: number; impressions: number }>;
};

type Payload = {
  window: SeoWindow;
  collected_at: string;
  gsc: { site: string; windows: Record<string, GscWindow> };
  bing: { site: string; windows: Record<string, BingWindow>; queries_28d: Array<{ query: string; date: string; clicks: number; impressions: number; avg_impression_position: number | null }> };
  internal: {
    dashboard?: {
      publishedPosts: number;
      researchViews: number;
      productPageViews: number;
      trialAccessClicks: number;
      feedbackCount: number;
    };
    product?: Record<string, number>;
  };
  sources: { gsc: string; bing: string; internal: string };
  errors: { gsc: string | null; bing: string | null; internal: string | null };
};

function fmt(value: number | null | undefined, suffix = "") {
  if (value === null || value === undefined) return "—";
  return `${value}${suffix}`;
}

function StateTag({ state }: { state: string }) {
  const blocked = state === "BLOCKED";
  return (
    <span className={`scl-dash-tag ${blocked ? "is-blocked" : "is-ok"}`}>
      {blocked ? "[BLOCKED] 未取到数据" : "API 直连 · ok"}
    </span>
  );
}

function Kpi({ label, value, sub, blocked }: { label: string; value: string; sub?: string; blocked?: boolean }) {
  return (
    <div className={`scl-dash-kpi${blocked ? " is-blocked" : ""}`}>
      <span className="scl-dash-kpi-label">{label}</span>
      <strong>{blocked ? "BLOCKED" : value}</strong>
      {sub ? <small>{sub}</small> : null}
    </div>
  );
}

export function AdminSeoDashboard() {
  const [window, setWindow] = useState<SeoWindow>("7d");
  const [source, setSource] = useState<SeoSource>("all");
  const [caliber, setCaliber] = useState<"api" | "ui">("api");
  const [payload, setPayload] = useState<Payload | null>(null);
  const [loading, setLoading] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);

  const refresh = useCallback(async (selectedWindow: SeoWindow) => {
    setLoading(true);
    setRequestError(null);
    try {
      const res = await fetch(`/api/admin/seo-metrics?window=${selectedWindow}`, { cache: "no-store" });
      if (res.status === 401) {
        setRequestError("401 未登录或登录态失效，请重新登录后台。");
        setPayload(null);
        return;
      }
      if (!res.ok) {
        setRequestError(`${res.status} 请求失败，本次不沿用旧值。`);
        setPayload(null);
        return;
      }
      setPayload((await res.json()) as Payload);
    } catch (error) {
      setRequestError(`${error instanceof Error ? error.message : "请求失败"}，本次不沿用旧值。`);
      setPayload(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh(window);
  }, [window, refresh]);

  const showGsc = source === "all" || source === "gsc";
  const showBing = source === "all" || source === "bing";
  const showInternal = source === "all" || source === "internal";
  const lastKey = `last_${payload?.window ?? window}`;
  const prevKey = `prev_${payload?.window ?? window}`;
  const gscLast = payload?.gsc.windows[lastKey];
  const gscPrev = payload?.gsc.windows[prevKey];
  const bingLast = payload?.bing.windows[lastKey];
  const bingPrev = payload?.bing.windows[prevKey];
  const gscBlocked = payload?.sources.gsc === "BLOCKED";
  const bingBlocked = payload?.sources.bing === "BLOCKED";
  const internalBlocked = payload?.sources.internal === "BLOCKED";

  return (
    <section className="scl-dash" aria-label="运营数据看板">
      <div className="scl-dash-controls" role="group" aria-label="看板筛选">
        <span className="scl-dash-mono">窗口</span>
        <button type="button" className={`button ${window === "7d" ? "primary" : "ghost"}`} aria-pressed={window === "7d"} onClick={() => setWindow("7d")}>7d vs prev 7d</button>
        <button type="button" className={`button ${window === "28d" ? "primary" : "ghost"}`} aria-pressed={window === "28d"} onClick={() => setWindow("28d")}>28d vs prev 28d</button>
        <span className="scl-dash-mono">数据源</span>
        <select value={source} aria-label="按数据源筛选" onChange={(e) => setSource(e.target.value as SeoSource)}>
          <option value="all">全部</option>
          <option value="gsc">仅 GSC</option>
          <option value="bing">仅 Bing</option>
          <option value="internal">仅站内事件</option>
        </select>
        <span className="scl-dash-mono">口径</span>
        <select value={caliber} aria-label="选择数据口径" onChange={(e) => setCaliber(e.target.value as "api" | "ui")}>
          <option value="api">API 直连（默认）</option>
          <option value="ui">GSC 界面导出（历史基线）</option>
        </select>
        <button type="button" className="button primary" onClick={() => void refresh(window)} disabled={loading}>
          {loading ? "刷新中…" : "立即刷新"}
        </button>
      </div>

      <p className="scl-dash-mono" role="status">
        {loading ? "请求态：拉取中…" : payload ? `请求态：已直连 · 采集于 ${payload.collected_at}` : "请求态：待刷新"}
      </p>

      {requestError ? <div className="scl-dash-blocked" role="alert">{requestError}</div> : null}
      {payload?.errors.gsc ? <div className="scl-dash-blocked" role="alert">[BLOCKED] GSC：{payload.errors.gsc} · 本次不沿用旧值</div> : null}
      {payload?.errors.bing ? <div className="scl-dash-blocked" role="alert">[BLOCKED] Bing：{payload.errors.bing} · 本次不沿用旧值</div> : null}
      {payload?.errors.internal ? <div className="scl-dash-blocked" role="alert">[BLOCKED] 站内：{payload.errors.internal} · 本次不沿用旧值</div> : null}

      {caliber === "ui" ? (
        <div className="scl-dash-note" role="status">
          历史参考基线（GSC 界面导出，2026-08-03 → 11-02，92 天，窗口不同不可与 7d/28d 混算）：展示 645 / 点击 7 / CTR 1.09% / 全站加权平均排名 31.9。31.9 不是目标词排名，页面级只用相对排序。
        </div>
      ) : null}

      {showGsc ? (
        <div className="scl-dash-panel">
          <div className="scl-dash-panel-head">
            <h3>GSC · {payload?.window ?? window} 核心指标</h3>
            <StateTag state={payload?.sources.gsc ?? "BLOCKED"} />
          </div>
          <div className="scl-dash-kpis">
            <Kpi label="Clicks" value={fmt(gscLast?.queries.clicks)} sub={`vs prev ${fmt(gscPrev?.queries.clicks)}`} blocked={gscBlocked} />
            <Kpi label="Impressions" value={fmt(gscLast?.queries.impressions)} sub={`vs prev ${fmt(gscPrev?.queries.impressions)}`} blocked={gscBlocked} />
            <Kpi label="CTR" value={fmt(gscLast?.queries.ctr, "%")} sub="clicks / impressions" blocked={gscBlocked} />
            <Kpi label="Average position" value={fmt(gscLast?.queries.position)} sub="按曝光加权" blocked={gscBlocked} />
          </div>
          {gscLast?.queries.top_queries?.length ? (
            <div className="scl-dash-table-wrap">
              <table className="data-table">
                <thead><tr><th>Query</th><th>Clicks</th><th>Impressions</th></tr></thead>
                <tbody>{gscLast.queries.top_queries.map((row) => (
                  <tr key={row.query}><td>{row.query}</td><td>{row.clicks}</td><td>{row.impressions}</td></tr>
                ))}</tbody>
              </table>
            </div>
          ) : null}
          {gscLast?.pages.top_pages?.length ? (
            <div className="scl-dash-table-wrap">
              <table className="data-table">
                <thead><tr><th>Page</th><th>Clicks</th><th>Impressions</th></tr></thead>
                <tbody>{gscLast.pages.top_pages.map((row) => (
                  <tr key={row.page}><td>{row.page}</td><td>{row.clicks}</td><td>{row.impressions}</td></tr>
                ))}</tbody>
              </table>
            </div>
          ) : null}
        </div>
      ) : null}

      {showBing ? (
        <div className="scl-dash-panel">
          <div className="scl-dash-panel-head">
            <h3>Bing Webmaster · {payload?.window ?? window} 流量</h3>
            <StateTag state={payload?.sources.bing ?? "BLOCKED"} />
          </div>
          <div className="scl-dash-kpis">
            <Kpi label="Clicks" value={fmt(bingLast?.clicks)} sub={`vs prev ${fmt(bingPrev?.clicks)}`} blocked={bingBlocked} />
            <Kpi label="Impressions" value={fmt(bingLast?.impressions)} sub={`vs prev ${fmt(bingPrev?.impressions)}`} blocked={bingBlocked} />
            <Kpi label="按日明细" value={fmt(bingLast?.days.length)} sub="windows.*.days" blocked={bingBlocked} />
            <Kpi label="查询词" value={fmt(payload?.bing.queries_28d.length)} sub="queries_28d" blocked={bingBlocked} />
          </div>
          {payload?.bing.queries_28d.length ? (
            <div className="scl-dash-table-wrap">
              <table className="data-table">
                <thead><tr><th>Query</th><th>Date</th><th>Clicks</th><th>Impressions</th><th>Avg position</th></tr></thead>
                <tbody>{payload.bing.queries_28d.slice(0, 25).map((row, index) => (
                  <tr key={`${row.query}-${row.date}-${index}`}>
                    <td>{row.query}</td><td>{row.date}</td><td>{row.clicks}</td>
                    <td>{row.impressions}</td><td>{fmt(row.avg_impression_position)}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          ) : null}
        </div>
      ) : null}

      {showInternal ? (
        <div className="scl-dash-panel">
          <div className="scl-dash-panel-head">
            <h3>站内事件（唯一可信转化口径）</h3>
            <StateTag state={payload?.sources.internal ?? "BLOCKED"} />
          </div>
          <div className="scl-dash-kpis">
            <Kpi label="已发布文章" value={fmt(payload?.internal.dashboard?.publishedPosts)} blocked={internalBlocked} />
            <Kpi label="文章访问" value={fmt(payload?.internal.dashboard?.researchViews)} sub="post_events · view" blocked={internalBlocked} />
            <Kpi label="商品页访问" value={fmt(payload?.internal.dashboard?.productPageViews)} blocked={internalBlocked} />
            <Kpi label="试用访问请求" value={fmt(payload?.internal.dashboard?.trialAccessClicks)} blocked={internalBlocked} />
            <Kpi label="校准反馈" value={fmt(payload?.internal.dashboard?.feedbackCount)} blocked={internalBlocked} />
          </div>
        </div>
      ) : null}
    </section>
  );
}
