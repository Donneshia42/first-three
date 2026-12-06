import { NextRequest, NextResponse } from "next/server";
import { backend, insert } from "@/lib/store";
import { isAdmin, unauthorized } from "@/lib/guard";
import { FEATURES, STACKS, TOOLS } from "@/lib/data";
export const dynamic = "force-dynamic";
// Copies the git-tracked seed data into the tools / stacks / builtin_features tables (Postgres only).
export async function POST(req: NextRequest) {
  if (!isAdmin(req)) return unauthorized();
  if (backend !== "postgres") return NextResponse.json({ error: "seed tables need DATABASE_URL (Postgres); content is served from data/*.json meanwhile", backend }, { status: 400 });
  for (const t of TOOLS) await insert("tools", t, "live", t.slug);
  for (const s of STACKS) await insert("stacks", s, "live", s.slug);
  for (const f of FEATURES) await insert("builtin_features", f, "live", f.id);
  return NextResponse.json({ ok: true, tools: TOOLS.length, stacks: STACKS.length, features: FEATURES.length });
}
