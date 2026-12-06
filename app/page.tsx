import Picker from "./components/Picker";
import Signup from "./components/Signup";
import { APPS, STACKS, categories } from "@/lib/data";
import { allFeatures, allTools } from "@/lib/approved";

export const revalidate = 300;
export default async function Home() {
  const [tools, features] = await Promise.all([allTools(), allFeatures()]);
  const recent = [...features].sort((a, b) => b.verified.localeCompare(a.verified)).slice(0, 5);
  return (
    <>
      <section className="hero">
        <h1>Your first 3 AI tools, picked for your kind of business.</h1>
        <p>Skip the 500-tool lists. Tell us what you run and what you already pay for. We'll hand back 3 tools to start with, and show the AI already sitting in your apps.</p>
      </section>
      <Picker stacks={STACKS} apps={APPS} tools={tools} features={features} />
      <h2>Search {tools.length} tools</h2>
      <form className="search" action="/tools"><input name="q" placeholder="e.g. receptionist, captions, bookkeeping" aria-label="Search tools" /><button className="btn">Search</button></form>
      <div className="cats">{categories().map((c) => <a key={c} href={`/tools?cat=${encodeURIComponent(c)}`}>{c}</a>)}</div>
      <h2>Starter stacks by industry</h2>
      <div className="grid c2 list">{STACKS.map((s) => <a className="item" key={s.slug} href={`/stacks/${s.slug}`}><div className="card"><h3>{s.name}</h3><p className="small muted" style={{ margin: 0 }}>{s.intro}</p></div></a>)}</div>
      <h2>Already in your apps</h2>
      <p className="muted">{features.length} AI features we've tracked inside apps small businesses already pay for.</p>
      {recent.map((f) => <div className="feat" key={f.id}><strong>{APPS.find((a) => a.key === f.app)?.name || f.app}: {f.name}</strong><br /><span className="small">{f.what}</span></div>)}
      <p><a href="/already-in-your-apps">See the full tracker →</a></p>
      <Signup />
    </>
  );
}
