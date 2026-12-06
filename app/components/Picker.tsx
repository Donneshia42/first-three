"use client";
import { useEffect, useMemo, useState } from "react";
import type { App, Feature, Stack, Tool } from "@/lib/data";

type Props = { stacks: Stack[]; apps: App[]; tools: Tool[]; features: Feature[] };
export default function Picker({ stacks, apps, tools, features }: Props) {
  const [type, setType] = useState<string>("");
  const [have, setHave] = useState<string[]>([]);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const p = new URLSearchParams(location.search);
    const t = p.get("type"); const a = p.get("apps");
    if (t && stacks.some((s) => s.slug === t)) { setType(t); setShow(true); }
    if (a) setHave(a.split(",").filter((k) => apps.some((x) => x.key === k)));
  }, [stacks, apps]);
  const stack = stacks.find((s) => s.slug === type);
  const byslug = useMemo(() => Object.fromEntries(tools.map((t) => [t.slug, t])), [tools]);
  const picked = useMemo(() => {
    if (!stack) return [];
    return stack.slots.map((s) => {
      let slug = s.tool; let from: string | undefined;
      for (const a of have) if (s.swaps[a]) { if (s.swaps[a] !== slug) from = slug; slug = s.swaps[a]; break; }
      const tool = byslug[slug];
      return { ...s, tool, from: from ? byslug[from] : undefined, already: !!tool.app && have.includes(tool.app) };
    });
  }, [stack, have, byslug]);
  const built = features.filter((f) => have.includes(f.app));
  const appName = (k: string) => apps.find((a) => a.key === k)?.name || k;
  function toggle(k: string) { setHave((h) => (h.includes(k) ? h.filter((x) => x !== k) : [...h, k])); }
  function go() {
    setShow(true);
    const q = new URLSearchParams({ type, ...(have.length ? { apps: have.join(",") } : {}) });
    history.replaceState(null, "", `/?${q}#result`);
    setTimeout(() => document.getElementById("result")?.scrollIntoView({ behavior: "smooth" }), 50);
  }
  return (
    <div className="picker card">
      <div className="step">
        <label className="q">1. What kind of business?</label>
        <div className="chips">{stacks.map((s) => <button type="button" key={s.slug} className="chip" aria-pressed={type === s.slug} onClick={() => { setType(s.slug); setShow(false); }}>{s.name}</button>)}</div>
      </div>
      <div className="step">
        <label className="q">2. Which apps do you already pay for? <span className="muted small">(pick any)</span></label>
        <div className="chips">{apps.map((a) => <button type="button" key={a.key} className="chip" aria-pressed={have.includes(a.key)} onClick={() => toggle(a.key)}>{a.name}</button>)}</div>
      </div>
      <button className="btn" disabled={!type} onClick={go}>Show my first three</button>
      {show && stack && (
        <div id="result" style={{ marginTop: 20 }}>
          <h2 style={{ marginTop: 0 }}>Your first three, for {stack.plural}</h2>
          <div className="grid c3">
            {picked.map((p, i) => (
              <div className="card slot" key={p.job}>
                <div className="job"><span className="num">{i + 1}</span>{p.job}</div>
                <h3 style={{ marginTop: 10 }}><a href={`/tools/${p.tool.slug}`}>{p.tool.name}</a></h3>
                {p.already && <p><span className="badge have">You already pay for this</span></p>}
                {p.from && <p className="small muted">Swapped in instead of {p.from.name} because you use {p.tool.app ? appName(p.tool.app) : "it"}.</p>}
                <p className="small">{p.why}</p>
                <p className="small muted">{p.tool.pricing}</p>
                <a className="btn alt" href={`/go/${p.tool.slug}`} rel={p.tool.affiliate ? "sponsored noopener" : "noopener"} target="_blank">Visit {p.tool.name}</a>
              </div>
            ))}
          </div>
          <h2>Already in your apps</h2>
          {have.length === 0 ? <p className="muted">Pick the apps you use above and we'll show the AI features you already have, so you don't pay twice.</p> :
            built.length === 0 ? <p className="muted">We don't have built-in AI features logged for those apps yet. <a href="/submit">Know one? Tell us.</a></p> :
            built.map((f) => (
              <div className="feat" key={f.id}><strong>{appName(f.app)}: {f.name}</strong> <span className="small muted">({f.plan})</span><br /><span className="small">{f.what}</span> <a className="src" href={f.source} target="_blank" rel="noopener">source</a></div>
            ))}
          <p className="small"><a href={`/stacks/${stack.slug}`}>See the full {stack.name.toLowerCase()} stack page →</a></p>
          <p className="small muted">Some links are affiliate links. We only list tools that fit the job.</p>
        </div>
      )}
    </div>
  );
}
