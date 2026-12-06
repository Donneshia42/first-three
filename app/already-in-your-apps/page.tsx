import { APPS } from "@/lib/data";
import { allFeatures } from "@/lib/approved";
import Signup from "../components/Signup";
export const revalidate = 300;
export const metadata = { title: "Already in your apps: AI features you may already pay for", description: "A running tracker of AI features built into QuickBooks, Shopify, Google Workspace, Microsoft 365, GoHighLevel, Square, Canva and more." };
export default async function Tracker({ searchParams }: { searchParams: Promise<{ app?: string }> }) {
  const { app = "" } = await searchParams;
  const features = await allFeatures();
  const shown = features.filter((f) => !app || f.app === app);
  const used = APPS.filter((a) => features.some((f) => f.app === a.key));
  return (<>
    <section className="hero"><h1>Already in your apps</h1><p>AI features built into software small businesses already pay for. Check here before buying a new tool. Updated as apps ship new features.</p></section>
    <div className="cats"><a href="/already-in-your-apps" className={!app ? "on" : ""}>All apps</a>{used.map((a) => <a key={a.key} className={app === a.key ? "on" : ""} href={`/already-in-your-apps?app=${a.key}`}>{a.name}</a>)}</div>
    {shown.map((f) => <div className="feat" key={f.id}><strong>{APPS.find((a) => a.key === f.app)?.name || f.app}: {f.name}</strong> {f.community && <span className="badge comm">Community</span>} <span className="small muted">({f.plan})</span><br /><span className="small">{f.what}</span><br /><span className="src">Checked {f.verified} · <a href={f.source} target="_blank" rel="noopener">source</a></span></div>)}
    <p>Spotted a new one? <a href="/submit">Report a built-in AI feature</a>.</p>
    <Signup />
  </>);
}
