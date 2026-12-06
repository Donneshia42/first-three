import { NextRequest, NextResponse } from "next/server";
import { insert } from "@/lib/store";
import { clean, rateLimited } from "@/lib/guard";
export async function POST(req: NextRequest) {
  if (rateLimited(req, "sm", 20)) return new NextResponse(null, { status: 204 });
  try { const b = await req.json(); const q = clean(b.q, 80).toLowerCase(); if (q) await insert("searches", { q }); } catch {}
  return new NextResponse(null, { status: 204 });
}
