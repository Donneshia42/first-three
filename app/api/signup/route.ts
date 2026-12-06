import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { insert, all, logError } from "@/lib/store";
import { clean, emailProblem, rateLimited } from "@/lib/guard";

export async function POST(req: NextRequest) {
  if (rateLimited(req, "signup", 5)) return NextResponse.json({ error: "Too many tries. Wait a minute." }, { status: 429 });
  let body: Record<string, unknown> = {};
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Bad request" }, { status: 400 }); }
  if (body.website) return NextResponse.json({ ok: true }); // honeypot
  const problem = emailProblem(body.email);
  if (problem) return NextResponse.json({ error: problem }, { status: 400 });
  const email = String(body.email).trim().toLowerCase();
  const source = clean(body.source, 120);
  try {
    const existing = (await all("signups")).find((r) => r.email === email);
    if (existing) return NextResponse.json({ ok: true, already: true });
    let resendId: string | null = null; let resendError: string | null = null;
    if (process.env.RESEND_API_KEY && process.env.RESEND_SEGMENT_ID) {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const r = await resend.contacts.create({ email, unsubscribed: false, segments: [{ id: process.env.RESEND_SEGMENT_ID }] });
      if (r.error) { resendError = r.error.message; await logError("signup-resend", r.error.message); } else resendId = r.data?.id || null;
    } else resendError = "resend not configured";
    await insert("signups", { email, source, resend_id: resendId, resend_error: resendError });
    return NextResponse.json({ ok: true });
  } catch (e) {
    await logError("signup", e);
    return NextResponse.json({ error: "Couldn't save that. Try again in a minute." }, { status: 500 });
  }
}
