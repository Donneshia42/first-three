import toolsJson from "@/data/tools.json";
import featuresJson from "@/data/features.json";
import stacksJson from "@/data/stacks.json";
import appsJson from "@/data/apps.json";

export type Tool = { slug: string; name: string; category: string; tagline: string; description: string; pricing: string; url: string; source: string; verified: string; bestFor: string; app?: string; affiliate?: string; community?: boolean };
export type Feature = { id: string; app: string; name: string; what: string; plan: string; source: string; verified: string; status: string; community?: boolean };
export type Slot = { job: string; tool: string; why: string; swaps: Record<string, string> };
export type Stack = { slug: string; name: string; plural: string; intro: string; slots: Slot[] };
export type App = { key: string; name: string };

export const TOOLS = toolsJson as Tool[];
export const FEATURES = featuresJson as Feature[];
export const STACKS = stacksJson as Stack[];
export const APPS = appsJson as App[];
export const SITE = {
  name: "First Three",
  tagline: "Your first 3 AI tools, picked for your kind of business.",
  url: process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "development" ? "https://firstthreeai.com" : process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
};
export const appName = (k: string) => APPS.find((a) => a.key === k)?.name || k;
export const toolBySlug = (s: string) => TOOLS.find((t) => t.slug === s);
export const categories = () => Array.from(new Set(TOOLS.map((t) => t.category))).sort();
export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 60);

export type PickedSlot = { job: string; tool: Tool; why: string; alreadyHave: boolean; swappedFrom?: string };
export function pickStack(stack: Stack, apps: string[]): PickedSlot[] {
  return stack.slots.map((s) => {
    let slug = s.tool;
    let swappedFrom: string | undefined;
    for (const a of apps) {
      if (s.swaps[a]) { swappedFrom = slug === s.swaps[a] ? undefined : slug; slug = s.swaps[a]; break; }
    }
    const tool = toolBySlug(slug)!;
    const alreadyHave = !!tool.app && apps.includes(tool.app);
    return { job: s.job, tool, why: s.why, alreadyHave, swappedFrom: swappedFrom && swappedFrom !== slug ? swappedFrom : undefined };
  });
}
