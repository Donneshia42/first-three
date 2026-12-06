import { NextRequest, NextResponse } from "next/server";
import { insert, logError } from "@/lib/store";
import { clean, rateLimited } from "@/lib/guard";
export async function POST(req: NextRequest) {
  if (rateLimited(req, "submit", 5)) return NextResponse.json({ error: "Too many tries. Wait a minute." }, { status: 429 });
  let b: Record<string, unknown> = {};
  try { b = await req.json(); } catch { return NextResponse.json({ error: "Bad request" }, { status: 400 }); }
  if (b.website) return NextResponse.json({ ok: true });
  const kind = b.kind === "feature" ? "feature" : "tool";
  const name = clean(b.name, 100), url = clean(b.url, 300), description = clean(b.description, 600);
  if (!name || !description || !/^https?:\/\/[^\s]+\.[^\s]+/.test(url)) return NextResponse.json({ error: "Please add a name, a working link and a short description." }, { status: 400 });
  try {
    const row = await insert("submissions", { kind, name, url, description, app: clean(b.app, 40), category: clean(b.category, 40), email: clean(b.email, 200) }, "pending");
    return NextResponse.json({ ok: true, id: row.id });
  } catch (e) { await logError("submit", e); return NextResponse.json({ error: "Couldn't save that. Try again." }, { status: 500 }); }
}
