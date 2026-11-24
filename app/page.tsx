import type { Metadata } from "next";
import Link from "next/link";
import { getPublicPosts } from "@/lib/domains/content";
import { labelForTopic } from "@/lib/format";

const leadRadarProductHref = "/products/leadradar";
const homeTitle = "Scene Fixes & Listing Autopsies — Where Work Gets Stuck | SoloClientLab";
const homeDescription =
  "One real scene at a time — where it's stuck, what to change first, and what actually happened. Series 01: Listing Autopsy, with the numbers behind every call.";

export const metadata: Metadata = {
  title: {
    absolute: homeTitle
  },
  description: homeDescription,
  alternates: {
    canonical: "/"
  },
  openGraph: {
    title: homeTitle,
    description: homeDescription,
    url: "/",
    type: "website",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "SoloClientLab scene fix case file preview"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: homeTitle,
    description: homeDescription,
    images: ["/opengraph-image"]
  }
};

function ProductWindow({ compact = false }: { compact?: boolean }) {
  const signals = compact
    ? [
        ["Prototype quote requested", "Source language captured with context"],
        ["Supplier recommendation needed", "Matched to a saved buying pattern"]
      ]
    : [
        ["Looking for a small-batch CNC partner", "Public thread · 2h ago · request for quote"],
        ["Need a faster way to source anodized parts", "Forum reply · Yesterday · vendor search"],
        ["Comparing lead times for prototype work", "Community post · 2d ago · follow-up"]
      ];

  return (
    <div className={`scl-product-window${compact ? " is-compact" : ""}`} aria-label="LeadRadar sample workflow preview">
      <div className="scl-window-bar">
        <div className="scl-window-dots" aria-hidden="true"><i /><i /><i /></div>
        <div className="scl-window-label">{compact ? "LEADRADAR" : "SAMPLE DATA · LEADRADAR"}</div>
      </div>
      <div className="scl-window-body">
        <div className="scl-app-top">
          <span className="scl-app-name">{compact ? "Review queue" : "Buying signals"}</span>
          <span className="scl-app-action">{compact ? "Export" : "Review queue ↗"}</span>
        </div>
        {!compact ? (
          <div className="scl-metrics">
            <div><small>NEW SIGNALS</small><strong>18</strong></div>
            <div><small>HIGH INTENT</small><strong>06</strong></div>
            <div><small>TO REVIEW</small><strong>12</strong></div>
          </div>
        ) : null}
        <div className="scl-signal-list">
          {signals.map(([title, detail], index) => (
            <div className="scl-signal" key={title}>
              <span className="scl-signal-dot" />
              <div><h3>{title}</h3><p>{detail}</p></div>
              {!compact ? <span className="scl-signal-tag">{["HIGH", "NEW", "REVIEW"][index]}</span> : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default async function HomePage() {
  const posts = await getPublicPosts();
  // 专注点改为「商品拆解」（listing autopsy）后，首页卡片不再需要按旧主题优先排序，
  // 直接取最新即可：读者关心的是最近判了什么，不是题材归属。
  const guideCards = posts.slice(0, 3).map((post) => ({
    meta: `${labelForTopic(post.topic_tag)} · ${post.read_time ?? "6 min read"}`,
    title: post.title,
    summary: post.summary ?? "",
    href: `/research/${post.slug}`
  }));

  return (
    <div className="home-reference" id="top">
      <section className="scl-hero container">
        <div className="scl-hero-copy">
          <div className="scl-mono">SoloClientLab · Scene fixes · Series 01: Listing Autopsy</div>
          <h1>Why a product doesn&apos;t sell — and what to change first.</h1>
          <p>I start with one real scene, find the single step where it's stuck, change one thing, and write down what actually happened — including where my judgment was wrong. Series 01 is Listing Autopsy: real products priced against a 20-item benchmark.</p>
          <div className="scl-actions">
            <Link className="button primary" href="/research" prefetch={false}>Browse case files <span aria-hidden="true">→</span></Link>
            <Link className="button secondary" href="/about" prefetch={false}>See the method <span aria-hidden="true">→</span></Link>
          </div>
          <div className="scl-microcopy">Real scenes. Real numbers. Including the calls I got wrong.</div>
        </div>
        <ProductWindow />
      </section>

      <div className="scl-trust container">
        <div><b>01</b> One scene at a time</div>
        <div><b>02</b> Numbers before opinions</div>
        <div><b>03</b> Wrong calls stay published</div>
      </div>

      <section className="scl-section container" id="leadradar">
        <div className="scl-section-heading">
          <div><div className="scl-mono">Tools from the case files</div><h2>The tool came after the judgment.</h2></div>
          <p>When one stuck step keeps repeating, I build the smallest thing that removes it. No pretend launch dates.</p>
        </div>
        <div className="scl-featured">
          <div>
            <h3>Find useful demand signals before they disappear.</h3>
            <p>Turn scattered public conversations into a reviewable list of opportunities, so you can decide what deserves a follow-up.</p>
            <Link className="button primary" href={leadRadarProductHref} prefetch={false}>See the tool behind the case files <span aria-hidden="true">→</span></Link>
          </div>
          <ProductWindow compact />
        </div>
      </section>

      <section className="scl-section container" id="about">
        <div className="scl-section-heading">
          <div><div className="scl-mono">The method · four moves</div><h2>One real scene, one stuck step, one change.</h2></div>
          <p>Every case file follows the same four moves. The tools come after the judgment — never before.</p>
        </div>
        <div className="scl-problem-list">
          {[
            ["Spot the stuck step", "Isolate the single bottleneck in a real workflow — no broad \"growth\" advice."],
            ["Make one change", "Test the smallest possible fix: a pricing tweak, a filter rule, or a one-page script."],
            ["Publish the blind spot", "Write down where the judgment could be wrong before seeing the outcome."],
            ["Verify with numbers", "Track real metrics; turn repeated fixes into lightweight tools."]
          ].map(([title, body], index) => (
            <div className="scl-problem" key={title}>
              <span>{String(index + 1).padStart(2, "0")}</span><h3>{title}</h3><p>{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="scl-section container" id="guides">
        <div className="scl-section-heading scl-guides-heading">
          <div><div className="scl-mono">Autopsies &amp; notes</div><h2>What I got right, and what I got wrong.</h2></div>
          <Link className="button secondary" href="/research" prefetch={false}>Browse all writing <span aria-hidden="true">→</span></Link>
        </div>
        {guideCards.length ? (
          <div className="scl-guide-grid">
            {guideCards.map((guide) => (
              <Link className="scl-guide" href={guide.href} key={guide.href} prefetch={false}>
                <div className="scl-mono">{guide.meta}</div>
                <h3>{guide.title}</h3>
                <p>{guide.summary}</p>
                <div className="scl-guide-meta">PRACTICAL GUIDE →</div>
              </Link>
            ))}
          </div>
        ) : null}
      </section>

      <section className="scl-closing container">
        <div className="scl-mono">Start small</div>
        <h2>Start with one scene.</h2>
        <p>Pick a stuck step, change one thing, and record what happened. Use the tool only where it earns its place.</p>
        <Link className="button primary" href={leadRadarProductHref} prefetch={false}>See the tool behind the case files <span aria-hidden="true">→</span></Link>
      </section>
    </div>
  );
}
