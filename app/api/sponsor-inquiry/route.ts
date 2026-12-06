import { NextRequest, NextResponse } from "next/server";
import { insert, logError } from "@/lib/store";
import { clean, emailProblem, rateLimited } from "@/lib/guard";
export async function POST(req: NextRequest) {
  if (rateLimited(req, "sponsor", 4)) return NextResponse.json({ error: "Too many tries. Wait a minute." }, { status: 429 });
  let b: Record<string, unknown> = {};
  try { b = await req.json(); } catch { return NextResponse.json({ error: "Bad request" }, { status: 400 }); }
  if (b.website) return NextResponse.json({ ok: true });
  const p = emailProblem(b.email);
  if (p) return NextResponse.json({ error: p }, { status: 400 });
  const name = clean(b.name, 100), company = clean(b.company, 120);
  if (!name || !company) return NextResponse.json({ error: "Please add your name and company." }, { status: 400 });
  try {
    await insert("sponsor_inquiries", { name, company, email: String(b.email).trim().toLowerCase(), url: clean(b.url, 300), interest: clean(b.interest, 80), message: clean(b.message, 1000) }, "new");
    return NextResponse.json({ ok: true });
  } catch (e) { await logError("sponsor-inquiry", e); return NextResponse.json({ error: "Couldn't save that. Try again." }, { status: 500 }); }
}
