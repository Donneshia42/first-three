import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Signup from "@/app/components/Signup";
import { APPS, FEATURES, STACKS, toolBySlug, appName } from "@/lib/data";

export function generateStaticParams() { return STACKS.map((s) => ({ slug: s.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const s = STACKS.find((x) => x.slug === slug);
  if (!s) return {};
  const names = s.slots.map((x) => toolBySlug(x.tool)!.name).join(", ");
  return { title: `Best AI tools for ${s.name.toLowerCase()}: a 3-tool starter stack`, description: `${s.intro} Our pick: ${names}.`, alternates: { canonical: `/stacks/${s.slug}` } };
}
export default async function StackPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = STACKS.find((x) => x.slug === slug);
  if (!s) notFound();
  const swapApps = Array.from(new Set(s.slots.flatMap((x) => Object.keys(x.swaps))));
  const ld = { "@context": "https://schema.org", "@type": "ItemList", name: `AI starter stack for ${s.name}`, itemListElement: s.slots.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: toolBySlug(x.tool)!.name })) };
  return (<>
    <p className="crumbs"><a href="/stacks">Stacks</a> / {s.name}</p>
    <section className="hero"><h1>The first 3 AI tools for {s.name.toLowerCase()}</h1><p>{s.intro}</p></section>
    <div className="grid c3">
      {s.slots.map((x, i) => { const t = toolBySlug(x.tool)!; return (
        <div className="card slot" key={x.job}>
          <div className="job"><span className="num">{i + 1}</span>{x.job}</div>
          <h3 style={{ marginTop: 10 }}><a href={`/tools/${t.slug}`}>{t.name}</a></h3>
          <p className="small">{x.why}</p><p className="small muted">{t.pricing}</p>
          {Object.keys(x.swaps).length > 0 && <p className="small muted">Already use {Object.keys(x.swaps).map(appName).join(" or ")}? Use {Array.from(new Set(Object.values(x.swaps))).map((v) => toolBySlug(v)!.name).join(" / ")} instead.</p>}
          <a className="btn alt" href={`/go/${t.slug}`} target="_blank" rel={t.affiliate ? "sponsored noopener" : "noopener"}>Visit {t.name}</a>
        </div>); })}
    </div>
    <p><a className="btn" href={`/?type=${s.slug}#result`}>Personalize this for the apps you use</a></p>
    <h2>AI you might already have</h2>
    <p className="muted">Before paying for anything new, check these built-in features in apps {s.plural} commonly use.</p>
    {FEATURES.filter((f) => swapApps.includes(f.app) || s.slots.some((x) => toolBySlug(x.tool)!.app === f.app)).slice(0, 8).map((f) => (
      <div className="feat" key={f.id}><strong>{APPS.find((a) => a.key === f.app)?.name}: {f.name}</strong> <span className="small muted">({f.plan})</span><br /><span className="small">{f.what}</span> <a className="src" href={f.source} target="_blank" rel="noopener">source</a></div>
    ))}
    <h2>Other stacks</h2>
    <div className="cats">{STACKS.filter((o) => o.slug !== s.slug).map((o) => <a key={o.slug} href={`/stacks/${o.slug}`}>{o.name}</a>)}</div>
    <Signup />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
  </>);
}
