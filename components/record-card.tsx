import Link from "next/link";
import type { RecordWithSeries } from "@/lib/types";

const STEPS = [
  { key: "scene", label: "Scene", hint: "What I saw" },
  { key: "stuck", label: "Stuck", hint: "Where it froze" },
  { key: "change", label: "Change", hint: "What I did" },
  { key: "result", label: "Result", hint: "What happened" }
] as const;

export function RecordWrongCall({ text }: { text: string }) {
  return (
    <blockquote className="scl-wrong-call">
      <div className="scl-wrong-call-head">
        <span className="scl-wrong-mark" aria-hidden="true">“</span>
        <span>What I got wrong</span>
      </div>
      <p>{text}</p>
    </blockquote>
  );
}

export function RecordTimeline({
  record,
  collapsible = false
}: {
  record: RecordWithSeries;
  collapsible?: boolean;
}) {
  const primary = STEPS.filter((step) => !collapsible || step.key === "scene" || step.key === "stuck");
  const secondary = collapsible ? STEPS.filter((step) => step.key === "change" || step.key === "result") : [];

  const stepRow = (step: (typeof STEPS)[number]) => (
    <div className="scl-step" key={step.key}>
      <div className="scl-step-rail" aria-hidden="true"><span className="scl-step-dot" /></div>
      <div className="scl-step-body">
        <div className="scl-step-label">{step.label} <span>· {step.hint}</span></div>
        <p>{record[step.key]}</p>
      </div>
    </div>
  );

  return (
    <div className="scl-timeline">
      {primary.map(stepRow)}
      {secondary.length ? (
        <details className="scl-steps-more">
          <summary>What changed &amp; what happened</summary>
          <div className="scl-steps-more-body">{secondary.map(stepRow)}</div>
        </details>
      ) : null}
    </div>
  );
}

export function RecordCard({
  record,
  firstScreen = false
}: {
  record: RecordWithSeries;
  firstScreen?: boolean;
}) {
  return (
    <article className={`scl-note-card${firstScreen ? " is-latest" : ""}`}>
      <div className="scl-note-head">
        <div className="scl-note-meta">
          <time className="scl-note-date">{record.date}</time>
          <span className="scl-series-pill">{record.series_code} · {record.series_name}</span>
        </div>
        <Link href={`/records/${record.slug}`} prefetch={false} className="scl-note-read">
          Read record <span aria-hidden="true">→</span>
        </Link>
      </div>

      {record.title ? <h3 className="scl-note-title">{record.title}</h3> : null}

      <RecordTimeline record={record} collapsible={firstScreen} />
      <RecordWrongCall text={record.wrong_call} />
    </article>
  );
}
