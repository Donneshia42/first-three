import type { MetadataRoute } from "next";
import { SITE, STACKS, TOOLS } from "@/lib/data";
export default function sitemap(): MetadataRoute.Sitemap {
  const u = SITE.url; const now = new Date();
  return [
    { url: `${u}/`, lastModified: now, priority: 1 },
    { url: `${u}/stacks`, lastModified: now }, { url: `${u}/tools`, lastModified: now },
    { url: `${u}/already-in-your-apps`, lastModified: now, changeFrequency: "weekly" },
    { url: `${u}/submit` }, { url: `${u}/sponsor` },
    ...STACKS.map((s) => ({ url: `${u}/stacks/${s.slug}`, lastModified: now, priority: 0.8 })),
    ...TOOLS.map((t) => ({ url: `${u}/tools/${t.slug}`, lastModified: now })),
  ];
}
