import Link from "next/link";
import type { RecordWithSeries } from "@/lib/types";

const FIELDS = [
  { key: "scene", label: "Scene" },
  { key: "stuck", label: "Stuck" },
  { key: "change", label: "Change" },
  { key: "result", label: "Result" },
  { key: "wrong_call", label: "Wrong call" }
] as const;

export function RecordFiveLines({ record }: { record: RecordWithSeries }) {
  return (
    <dl className="scl-record-five">
      {FIELDS.map((field) => (
        <div className="scl-record-five-row" key={field.key}>
          <dt>{field.label}</dt>
          <dd className={field.key === "wrong_call" ? "is-wrong" : undefined}>{record[field.key]}</dd>
        </div>
      ))}
    </dl>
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
    <article className={`scl-record-card${firstScreen ? " is-first" : ""}`}>
      <div className="scl-record-card-head">
        <span className="scl-record-date">{record.date}</span>
        <span className="scl-record-series">
          {record.series_code} · {record.series_name}
        </span>
        {record.title ? <span className="scl-record-title">{record.title}</span> : null}
      </div>
      <div className="scl-record-card-body">
        <RecordFiveLines record={record} />
      </div>
      <div className="scl-record-card-foot">
        <Link href={`/records/${record.slug}`} prefetch={false}>Read this record →</Link>
      </div>
    </article>
  );
}
