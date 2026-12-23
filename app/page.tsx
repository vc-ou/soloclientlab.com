import type { Metadata } from "next";
import Link from "next/link";
import { RecordCard } from "@/components/record-card";
import { SubscribeForm } from "@/components/subscribe-form";
import { ToolOrigin } from "@/components/tool-origin";
import { getPublicProducts } from "@/lib/domains/catalog";
import { getPublicRecords, getPublicSeries } from "@/lib/domains/records";
import { hasNumber } from "@/lib/record-validation";
import type { RecordWithSeries } from "@/lib/types";

const homeTitle = "One scene at a time — real records, numbers, and wrong calls | SoloClientLab";
const homeDescription =
  "A public record stream: where a real scene got stuck, the one thing I changed, what the numbers did, and where my judgment was wrong.";

export const metadata: Metadata = {
  title: { absolute: homeTitle },
  description: homeDescription,
  alternates: { canonical: "/" },
  openGraph: {
    title: homeTitle,
    description: homeDescription,
    url: "/",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "SoloClientLab record stream preview" }]
  },
  twitter: { card: "summary_large_image", title: homeTitle, description: homeDescription, images: ["/opengraph-image"] }
};

/** 与商品详情页一致：去掉商品名里的中文括注，避免英文站出现中英混杂。 */
function displayProductName(name: string) {
  return name.split(/[（(]/)[0].trim();
}

/** 首屏规则（§6.1）：日期、数字、Wrong call 三者缺一不放首屏。 */
function qualifiesForFirstScreen(record: RecordWithSeries) {
  return Boolean(record.date) && Boolean(record.wrong_call?.trim()) &&
    (hasNumber(record.result) || hasNumber(record.scene));
}

type HomePageProps = {
  searchParams: Promise<{ series?: string }>;
};

export default async function HomePage({ searchParams }: HomePageProps) {
  const { series } = await searchParams;
  const activeSeries = series?.trim() || "all";

  const [allRecords, allSeries, products] = await Promise.all([
    getPublicRecords(),
    getPublicSeries(),
    getPublicProducts()
  ]);

  const records = activeSeries === "all"
    ? allRecords
    : allRecords.filter((record) => record.series_code === activeSeries);
  const firstRecord = records.find(qualifiesForFirstScreen) ?? null;
  const streamRecords = firstRecord
    ? records.filter((record) => record.id !== firstRecord.id)
    : records;

  return (
    <div className="scl-record-home" id="top">
      <section className="scl-record-head container">
        <div className="scl-mono">Record stream · Series 01: Listing Autopsy</div>
        <h1>One scene at a time.</h1>
        <p>Where it got stuck, what I changed, what actually happened — including the calls I got wrong.</p>
      </section>

      <nav className="scl-series-nav container" aria-label="Filter by series">
        <Link href="/" prefetch={false} className={`scl-series-link${activeSeries === "all" ? " is-active" : ""}`} aria-current={activeSeries === "all" ? "page" : undefined}>
          All records
        </Link>
        {allSeries.map((item) => (
          <Link
            key={item.id}
            href={`/?series=${encodeURIComponent(item.code)}`}
            prefetch={false}
            className={`scl-series-link${activeSeries === item.code ? " is-active" : ""}`}
            aria-current={activeSeries === item.code ? "page" : undefined}
          >
            {item.code} · {item.name}
          </Link>
        ))}
      </nav>

      <section className="scl-record-stream container" aria-label="Record stream">
        {firstRecord ? (
          <div className="scl-record-first">
            <div className="scl-mono">Latest record</div>
            <RecordCard record={firstRecord} firstScreen />
            <SubscribeForm sourcePage="record-first" sourceType="home" label="Subscribe to new records" />
          </div>
        ) : null}

        {streamRecords.length ? (
          <div className="scl-record-rest">
            {streamRecords.map((record) => <RecordCard record={record} key={record.id} />)}
          </div>
        ) : null}

        {!records.length ? (
          <div className="scl-record-empty" role="status">
            <p>No published records match this filter.</p>
            <Link href="/" prefetch={false}>Clear filter · show all</Link>
          </div>
        ) : null}
      </section>

      <section className="scl-tools-section container" id="tools">
        <div className="scl-mono">Tools</div>
        <h2>Tools that came after the judgment</h2>
        <div className="scl-tool-grid">
          {products.map((product) => (
            <article className="scl-tool-card" key={product.id}>
              <h3>{displayProductName(product.name)}</h3>
              <p>{product.short_description ?? product.promise ?? ""}</p>
              <ToolOrigin originRecord={product.origin_record} />
              <Link href={`/products/${product.slug}`} prefetch={false}>See the tool →</Link>
            </article>
          ))}
        </div>
      </section>

      <section className="scl-about-section container" id="about">
        <div className="scl-mono">About</div>
        <p>I keep these records myself. My judgment can be wrong — when it is, I leave it published.</p>
        <Link href="/about" prefetch={false}>More about the method →</Link>
      </section>

      <section className="scl-closing container" id="subscribe">
        <div className="scl-mono">Subscribe</div>
        <h2>Get new records by email.</h2>
        <SubscribeForm sourcePage="home-bottom" sourceType="home" />
      </section>
    </div>
  );
}
