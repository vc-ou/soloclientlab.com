import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RecordWrongCall } from "@/components/record-card";
import { SubscribeForm } from "@/components/subscribe-form";
import { getPublicRecordBySlug, getPublicRecords } from "@/lib/domains/records";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.soloclientlab.com";

export const revalidate = 300;
export const dynamicParams = true;

type RecordPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const records = await getPublicRecords();
  return records.map((record) => ({ slug: record.slug }));
}

export async function generateMetadata({ params }: RecordPageProps): Promise<Metadata> {
  const { slug } = await params;
  const record = await getPublicRecordBySlug(slug);
  if (!record) return {};

  const title = record.title || record.scene;
  const description = record.scene.slice(0, 160);
  return {
    title,
    description,
    alternates: { canonical: `/records/${record.slug}` },
    openGraph: { title, description, url: `${siteUrl}/records/${record.slug}`, type: "article" }
  };
}

const COMPARISON = [
  { key: "stuck", label: "The wrong turn", tone: "wrong" },
  { key: "change", label: "The correction", tone: "right" }
] as const;

export default async function RecordPage({ params }: RecordPageProps) {
  const { slug } = await params;
  const record = await getPublicRecordBySlug(slug);
  if (!record) notFound();

  const allRecords = await getPublicRecords();
  const sameSeries = allRecords.filter((item) => item.series_id === record.series_id && item.slug !== record.slug);

  return (
    <div className="scl-record-page container">
      <p className="scl-record-back"><Link href="/" prefetch={false}>← All records</Link></p>

      <article className="scl-note-detail">
        <header className="scl-note-detail-head">
          <div className="scl-note-meta">
            <time className="scl-note-date">{record.date}</time>
            <span className="scl-series-pill">{record.series_code} · {record.series_name}</span>
          </div>
          <h1>{record.title || record.scene}</h1>
          <p className="scl-note-lead">{record.scene}</p>
        </header>

        <section className="scl-note-section" aria-label="Result">
          <h2>What happened</h2>
          <p>{record.result}</p>
        </section>

        <section className="scl-compare" aria-label="Wrong turn and correction">
          {COMPARISON.map((item) => (
            <div className={`scl-compare-col is-${item.tone}`} key={item.key}>
              <h2>{item.label}</h2>
              <p>{record[item.key]}</p>
            </div>
          ))}
        </section>

        <RecordWrongCall text={record.wrong_call} />

        {record.tool_link ? (
          <div className="scl-note-tool">
            <span>Built after this record</span>
            <Link href={record.tool_link} prefetch={false}>{record.tool_link} →</Link>
          </div>
        ) : null}
      </article>

      {sameSeries.length ? (
        <section className="scl-record-series-nav">
          <h2>More in {record.series_code} · {record.series_name}</h2>
          <ul>
            {sameSeries.map((item) => (
              <li key={item.id}>
                <Link href={`/records/${item.slug}`} prefetch={false}>
                  {item.date} · {item.title || item.scene}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="scl-note-subscribe">
        <SubscribeForm sourcePage="record-detail" sourceType="newsletter_page" label="Get the next honest record by email" />
      </section>
    </div>
  );
}
