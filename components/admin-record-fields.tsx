"use client";

import { useEffect, useMemo, useState } from "react";
import { slugifyRecord, validateRecord } from "@/lib/record-validation";
import type { RecordStatus, SceneRecord, Series } from "@/lib/types";

const REQUIRED_FIELDS = [
  { key: "scene", label: "Scene", hint: "真实场景，一句话，带对象和数字" },
  { key: "stuck", label: "Stuck", hint: "卡住的那一步，具体到动作" },
  { key: "change", label: "Change", hint: "只改一处，写清楚改了什么" },
  { key: "result", label: "Result", hint: "验证数字；没有数字就写「尚无数字」" },
  { key: "wrong_call", label: "Wrong call", hint: "可能误判之处；强制填写，不能为空" }
] as const;

type FieldKey = (typeof REQUIRED_FIELDS)[number]["key"];

export function AdminRecordFields({
  record,
  series
}: {
  record: SceneRecord | null;
  series: Series[];
}) {
  const [date, setDate] = useState(record?.date ?? new Date().toISOString().slice(0, 10));
  const [seriesId, setSeriesId] = useState(record?.series_id ?? series[0]?.id ?? "");
  const [title, setTitle] = useState(record?.title ?? "");
  const [scene, setScene] = useState(record?.scene ?? "");
  const [stuck, setStuck] = useState(record?.stuck ?? "");
  const [change, setChange] = useState(record?.change ?? "");
  const [result, setResult] = useState(record?.result ?? "");
  const [wrongCall, setWrongCall] = useState(record?.wrong_call ?? "");
  const [toolLink, setToolLink] = useState(record?.tool_link ?? "");
  const [status, setStatus] = useState<RecordStatus>(record?.status ?? "draft");
  const [slug, setSlug] = useState(record?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(record));
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});
  const [dirty, setDirty] = useState(false);
  const [confirmNoNumber, setConfirmNoNumber] = useState(false);

  const values = useMemo(() => ({ scene, stuck, change, result, wrong_call: wrongCall }), [scene, stuck, change, result, wrongCall]);
  const validation = useMemo(() => validateRecord({ status, ...values }), [status, values]);

  useEffect(() => {
    if (!slugTouched) {
      setSlug(slugifyRecord(date, title || scene));
    }
  }, [date, title, scene, slugTouched]);

  function markDirty() {
    setDirty(true);
    setConfirmNoNumber(false);
  }

  function setField(key: FieldKey, value: string) {
    markDirty();
    if (key === "scene") setScene(value);
    if (key === "stuck") setStuck(value);
    if (key === "change") setChange(value);
    if (key === "result") setResult(value);
    if (key === "wrong_call") setWrongCall(value);
  }

  const fieldState = (key: FieldKey) => {
    const isMissing = validation.missingFields.includes(key);
    const showError = touched[key] && isMissing;
    return {
      "aria-invalid": showError ? true : undefined,
      className: showError ? "is-invalid" : undefined
    };
  };

  const canSubmit = validation.ok && (!validation.noNumberWarning || confirmNoNumber);
  const showConfirm = status === "published" && validation.noNumberWarning && !confirmNoNumber;

  return (
    <div className="admin-form">
      <input type="hidden" name="id" value={record?.id ?? ""} />
      <div className="scl-record-form-grid">
        <label className="scl-record-field">
          <span>date <b aria-hidden="true">*</b></span>
          <input name="date" type="date" value={date} required onChange={(e) => { setDate(e.target.value); markDirty(); }} />
        </label>
        <label className="scl-record-field">
          <span>series <b aria-hidden="true">*</b></span>
          <select name="series_id" value={seriesId} required onChange={(e) => { setSeriesId(e.target.value); markDirty(); }}>
            {series.map((s) => <option key={s.id} value={s.id}>{s.code} · {s.name}</option>)}
          </select>
        </label>
        <label className="scl-record-field full">
          <span>title（可选，不填用 Scene 首句）</span>
          <input name="title" type="text" value={title} onChange={(e) => { setTitle(e.target.value); markDirty(); }} />
        </label>

        {REQUIRED_FIELDS.map((field) => {
          const value = values[field.key];
          const state = fieldState(field.key);
          return (
            <label className="scl-record-field full" key={field.key}>
              <span>{field.label} <b aria-hidden="true">*</b></span>
              <textarea
                name={field.key}
                rows={3}
                value={value}
                {...state}
                onChange={(e) => setField(field.key, e.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, [field.key]: true }))}
              />
              <small>{field.hint}</small>
              {state["aria-invalid"] ? (
                <span className="scl-record-err" role="alert">
                  {field.key === "wrong_call" ? "必须写可能误判之处" : `${field.label} 不能为空`}
                </span>
              ) : null}
            </label>
          );
        })}

        <label className="scl-record-field">
          <span>tool_link（可选）</span>
          <input name="tool_link" type="text" value={toolLink} placeholder="/products/leadradar" onChange={(e) => { setToolLink(e.target.value); markDirty(); }} />
        </label>
        <label className="scl-record-field">
          <span>status <b aria-hidden="true">*</b></span>
          <select name="status" value={status} onChange={(e) => { setStatus(e.target.value as RecordStatus); markDirty(); }}>
            <option value="draft">draft（草稿）</option>
            <option value="published">published（已发布）</option>
            <option value="hidden">hidden（隐藏）</option>
          </select>
        </label>
        <label className="scl-record-field full">
          <span>slug <b aria-hidden="true">*</b></span>
          <input name="slug" type="text" value={slug} required onChange={(e) => { setSlug(e.target.value); setSlugTouched(true); markDirty(); }} />
        </label>
      </div>

      {validation.errors.length ? (
        <div className="scl-record-alert" role="alert">
          {validation.errors.map((error) => <div key={error}>{error}</div>)}
        </div>
      ) : null}

      {showConfirm ? (
        <div className="scl-record-confirm" role="group" aria-label="非阻塞发布确认">
          <span>这条没有数字，确认发布？</span>
          <button type="button" className="button primary" onClick={() => setConfirmNoNumber(true)}>确认发布</button>
          <button type="button" className="button ghost" onClick={() => setStatus("draft")}>返回修改</button>
        </div>
      ) : null}

      <div className="scl-record-actions">
        <button type="submit" className="button primary" disabled={!canSubmit}>
          保存为 {status}
        </button>
        {dirty ? <span className="scl-record-dirty" role="status">未保存改动</span> : null}
        <span className="metric-hint">published 时执行五项必填 + wrong_call 强制校验</span>
      </div>
    </div>
  );
}
