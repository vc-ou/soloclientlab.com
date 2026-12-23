import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RecordFiveLines } from "@/components/record-card";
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

export default async function RecordPage({ params }: RecordPageProps) {
  const { slug } = await params;
  const record = await getPublicRecordBySlug(slug);
  if (!record) notFound();

  const allRecords = await getPublicRecords();
  const sameSeries = allRecords.filter((item) => item.series_id === record.series_id && item.slug !== record.slug);

  return (
    <div className="scl-record-page container">
      <p className="scl-record-back"><Link href="/" prefetch={false}>← All records</Link></p>
      <article className="scl-record-detail">
        <div className="scl-record-card-head">
          <span className="scl-record-date">{record.date}</span>
          <span className="scl-record-series">{record.series_code} · {record.series_name}</span>
          {record.title ? <span className="scl-record-title">{record.title}</span> : null}
        </div>
        <div className="scl-record-card-body">
          <RecordFiveLines record={record} />
        </div>
        {record.tool_link ? (
          <div className="scl-record-tool">
            <span>Tool from this record</span>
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

      <SubscribeForm sourcePage="record" />
    </div>
  );
}
