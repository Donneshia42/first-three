import { STACKS } from "@/lib/data";
export const metadata = { title: "AI starter stacks by industry", description: "3-tool AI starter stacks for salons, cleaners, realtors, coaches, contractors, restaurants and more." };
export default function Stacks() {
  return (<>
    <section className="hero"><h1>AI starter stacks by industry</h1><p>Three tools per business type. Start here, add more later.</p></section>
    <div className="grid c2 list">{STACKS.map((s) => <a className="item" key={s.slug} href={`/stacks/${s.slug}`}><div className="card"><h3>{s.name}</h3><p className="small muted" style={{ margin: 0 }}>{s.intro}</p></div></a>)}</div>
  </>);
}
