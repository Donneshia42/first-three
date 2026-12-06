import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { FEATURES, STACKS, TOOLS, appName } from "@/lib/data";
import { allTools } from "@/lib/approved";

export const revalidate = 300;
export function generateStaticParams() { return TOOLS.map((t) => ({ slug: t.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const t = (await allTools()).find((x) => x.slug === slug);
  return t ? { title: `${t.name} for small business: what it does and who it's for`, description: `${t.tagline} ${t.pricing}.`, alternates: { canonical: `/tools/${t.slug}` } } : {};
}
export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug;
  const t = (await allTools()).find((x) => x.slug === slug);
  if (!t) notFound();
  const inStacks = STACKS.filter((s) => s.slots.some((x) => x.tool === t.slug || Object.values(x.swaps).includes(t.slug)));
  const feats = t.app ? FEATURES.filter((f) => f.app === t.app) : [];
  return (<>
    <p className="crumbs"><a href="/tools">Tools</a> / {t.name}</p>
    <section className="hero"><div className="row"><h1 style={{ margin: 0 }}>{t.name}</h1><span className="badge">{t.category}</span></div><p style={{ marginTop: 10 }}>{t.tagline}</p></section>
    <div className="card">
      <p>{t.description}</p>
      {t.bestFor && <p><strong>Best for:</strong> {t.bestFor}</p>}
      <p><strong>Pricing:</strong> {t.pricing}</p>
      <a className="btn" href={`/go/${t.slug}`} target="_blank" rel={t.affiliate ? "sponsored noopener" : "noopener"}>Visit {t.name}</a>
      <p className="src" style={{ marginTop: 12 }}>Source: <a href={t.source} target="_blank" rel="noopener">{t.source}</a> · checked {t.verified}{t.affiliate ? " · affiliate link" : ""}</p>
    </div>
    {feats.length > 0 && <><h2>AI already inside {appName(t.app!)}</h2>{feats.map((f) => <div className="feat" key={f.id}><strong>{f.name}</strong> <span className="small muted">({f.plan})</span><br /><span className="small">{f.what}</span> <a className="src" href={f.source} target="_blank" rel="noopener">source</a></div>)}</>}
    {inStacks.length > 0 && <><h2>Part of these starter stacks</h2><div className="cats">{inStacks.map((s) => <a key={s.slug} href={`/stacks/${s.slug}`}>{s.name}</a>)}</div></>}
  </>);
}
