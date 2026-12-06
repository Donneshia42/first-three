import { all } from "./store";
import { TOOLS, FEATURES, Tool, Feature, slugify } from "./data";

export async function approvedSubmissions() {
  try { return (await all("submissions")).filter((r) => r.status === "approved"); } catch { return []; }
}
export async function allTools(): Promise<Tool[]> {
  const extra = (await approvedSubmissions()).filter((r) => r.kind === "tool").map((r) => ({
    slug: slugify(String(r.name)), name: String(r.name), category: String(r.category || "Other"), tagline: String(r.description || "").slice(0, 120),
    description: String(r.description || ""), pricing: "See website", url: String(r.url), source: String(r.url), verified: String(r.approved_at || r.created_at).slice(0, 10), bestFor: "", community: true,
  }) as Tool).filter((t) => !TOOLS.some((x) => x.slug === t.slug));
  return [...TOOLS, ...extra];
}
export async function allFeatures(): Promise<Feature[]> {
  const extra = (await approvedSubmissions()).filter((r) => r.kind === "feature").map((r) => ({
    id: String(r.id), app: String(r.app || "other"), name: String(r.name), what: String(r.description || ""), plan: "Check your plan", source: String(r.url),
    verified: String(r.approved_at || r.created_at).slice(0, 10), status: "live", community: true,
  }) as Feature);
  return [...extra, ...FEATURES];
}
export async function activeSponsor() {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const weeks = await all("sponsor_weeks");
    return weeks.find((w) => w.status === "active" && String(w.start) <= today && String(w.end) >= today) || null;
  } catch { return null; }
}
