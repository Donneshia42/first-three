import { unstable_cache, revalidateTag } from "next/cache";
import { all, backend, readBlob, Row } from "./store";
import { put } from "@vercel/blob";
import { TOOLS, FEATURES, Tool, Feature, slugify } from "./data";

type PublicState = { approved: Row[]; sponsorWeeks: Row[] };
async function buildPublic(): Promise<PublicState> {
  const [subs, weeks] = await Promise.all([all("submissions"), all("sponsor_weeks")]);
  return { approved: subs.filter((r) => r.status === "approved"), sponsorWeeks: weeks };
}
// Read-heavy public data is cached (1h, tag "public"). With Blob it lives in one snapshot file rebuilt on admin changes.
const loadPublic = unstable_cache(async (): Promise<PublicState> => {
  try {
    if (backend === "postgres") return await buildPublic();
    if (backend === "blob") return ((await readBlob("db/_public.json")) as unknown as PublicState) || { approved: [], sponsorWeeks: [] };
  } catch (e) { console.error("loadPublic", e); }
  return { approved: [], sponsorWeeks: [] };
}, ["public-state-v1"], { revalidate: 3600, tags: ["public"] });

export async function rebuildPublic() {
  if (backend === "blob") {
    const state = await buildPublic();
    await put("db/_public.json", JSON.stringify(state), { access: "private", contentType: "application/json", addRandomSuffix: false, allowOverwrite: true });
  }
  revalidateTag("public", "max");
}

export async function approvedSubmissions() { return (await loadPublic()).approved || []; }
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
export async function sponsorWeeks() { return (await loadPublic()).sponsorWeeks || []; }
export async function activeSponsor() {
  const today = new Date().toISOString().slice(0, 10);
  return (await sponsorWeeks()).find((w) => w.status === "active" && String(w.start) <= today && String(w.end) >= today) || null;
}
