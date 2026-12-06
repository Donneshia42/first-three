import { unstable_cache } from "next/cache";
import SponsorForm from "../components/SponsorForm";
import { quickStats, backend } from "@/lib/store";
import { FEATURES, STACKS, TOOLS } from "@/lib/data";
export const revalidate = 21600;
export const metadata = { title: "Sponsor First Three", description: "Reach small business owners choosing their first AI tools. Featured stack spots and newsletter slots from $25/week." };
const cachedStats = unstable_cache(async () => quickStats(30), ["sponsor-stats-v1"], { revalidate: 21600 });
async function stats() {
  try { return { ...(await cachedStats()), ok: backend !== "none" }; } catch { return { views: 0, subs: 0, ok: false }; }
}
export default async function Sponsor() {
  const s = await stats();
  return (<>
    <section className="hero"><h1>Sponsor First Three</h1><p>Put your tool in front of small business owners at the exact moment they're choosing their first AI tools.</p></section>
    <div className="grid c3">
      <div className="card"><div className="stat">{s.views.toLocaleString()}</div><div className="muted small">pageviews, last 30 days</div></div>
      <div className="card"><div className="stat">{s.subs.toLocaleString()}</div><div className="muted small">newsletter subscribers</div></div>
      <div className="card"><div className="stat">{TOOLS.length} / {FEATURES.length}</div><div className="muted small">tools / built-in features tracked across {STACKS.length} industry stacks</div></div>
    </div>
    <p className="small muted">These numbers are counted by the site itself and update every few hours. We're new, so launch pricing is low and honest.</p>
    <h2>What you get</h2>
    <div className="grid c2">
      <div className="card"><h3>Featured stack + newsletter</h3><p className="small">A clearly labeled “Sponsored” card on the industry stack pages that fit your product, plus the sponsor line in that week's Tuesday email.</p><p><strong>From $25/week</strong></p></div>
      <div className="card"><h3>Sponsor bar</h3><p className="small">The small bar at the top of every page for one week. One sponsor at a time.</p><p><strong>Ask for launch pricing</strong></p></div>
    </div>
    <p className="small muted">We only take sponsors whose product genuinely fits small businesses. Sponsored placements are always labeled and never change our picks.</p>
    <h2>Get in touch</h2>
    <SponsorForm />
  </>);
}
