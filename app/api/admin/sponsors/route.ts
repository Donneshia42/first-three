import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { all, insert, setStatus } from "@/lib/store";
import { isAdmin, unauthorized, clean } from "@/lib/guard";
import { slugify } from "@/lib/data";
import { rebuildPublic } from "@/lib/approved";
export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) {
  if (!isAdmin(req)) return unauthorized();
  const [weeks, inquiries, clicks] = await Promise.all([all("sponsor_weeks"), all("sponsor_inquiries"), all("sponsor_clicks", 90)]);
  return NextResponse.json({ sponsor_weeks: weeks, inquiries, sponsor_clicks_90d: clicks.filter((c) => c.kind === "sponsor") });
}
// POST {name, url, tagline, cta?, start: "YYYY-MM-DD", end: "YYYY-MM-DD", price?} creates an active sponsor week.
// POST {id, status: "ended"} ends one.
export async function POST(req: NextRequest) {
  if (!isAdmin(req)) return unauthorized();
  const b = await req.json().catch(() => ({}));
  if (b.id && b.status) { const r = await setStatus("sponsor_weeks", String(b.id), clean(b.status, 20)); await rebuildPublic(); revalidatePath("/", "layout"); return NextResponse.json({ ok: !!r, row: r }); }
  const name = clean(b.name, 80), url = clean(b.url, 300);
  if (!name || !/^https?:\/\//.test(url) || !/^\d{4}-\d{2}-\d{2}$/.test(String(b.start)) || !/^\d{4}-\d{2}-\d{2}$/.test(String(b.end))) return NextResponse.json({ error: "name, url, start, end (YYYY-MM-DD) required" }, { status: 400 });
  const row = await insert("sponsor_weeks", { name, slug: `s-${slugify(name)}`, url, tagline: clean(b.tagline, 140), cta: clean(b.cta, 30) || "Learn more", start: b.start, end: b.end, price: Number(b.price) || null }, "active");
  await rebuildPublic();
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true, row });
}
