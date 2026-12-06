import { after } from "next/server";
import { categories } from "@/lib/data";
import { allTools } from "@/lib/approved";
import { insert } from "@/lib/store";

const seen = new Set<string>();

export const metadata = { title: "AI tools for small business", description: "Search AI tools for small businesses by job: receptionist, content, bookkeeping, scheduling and more. Every listing links to its source." };
export default async function Tools({ searchParams }: { searchParams: Promise<{ q?: string; cat?: string }> }) {
  const { q = "", cat = "" } = await searchParams;
  const tools = await allTools();
  const needle = q.trim().toLowerCase().slice(0, 80);
  const shown = tools.filter((t) => (!cat || t.category === cat) && (!needle || [t.name, t.category, t.tagline, t.description, t.bestFor].join(" ").toLowerCase().includes(needle)));
  if (needle && shown.length === 0 && !seen.has(needle) && seen.size < 500 && (seen.add(needle), true)) after(() => insert("searches", { q: needle, cat }).catch(() => {}));
  return (<>
    <section className="hero"><h1>AI tools for small business</h1><p>{tools.length} tools, each with a link to where we checked it.</p></section>
    <form className="search" action="/tools"><input name="q" defaultValue={q} placeholder="Search tools" aria-label="Search tools" />{cat && <input type="hidden" name="cat" value={cat} />}<button className="btn">Search</button></form>
    <div className="cats"><a href="/tools" className={!cat ? "on" : ""}>All</a>{categories().map((c) => <a key={c} className={cat === c ? "on" : ""} href={`/tools?cat=${encodeURIComponent(c)}${q ? `&q=${encodeURIComponent(q)}` : ""}`}>{c}</a>)}</div>
    {shown.length === 0 ? <div className="card"><p>No tools match “{q}” yet. We log these searches to decide what to add next.</p><p><a href="/submit">Suggest a tool</a></p></div> :
      <div className="grid c2 list">{shown.map((t) => <a className="item" key={t.slug} href={`/tools/${t.slug}`}><div className="card"><div className="row"><h3 style={{ margin: 0 }}>{t.name}</h3><span className="badge">{t.category}</span>{t.community && <span className="badge comm">Community pick</span>}</div><p className="small" style={{ marginBottom: 0 }}>{t.tagline}</p></div></a>)}</div>}
  </>);
}
