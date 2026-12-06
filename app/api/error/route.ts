import { NextRequest, NextResponse } from "next/server";
import { insert } from "@/lib/store";
import { clean, rateLimited } from "@/lib/guard";
export async function POST(req: NextRequest) {
  if (rateLimited(req, "err", 5)) return new NextResponse(null, { status: 204 });
  try { const b = await req.json(); await insert("errors", { where: clean(b.where, 40), message: clean(b.message, 500), path: clean(b.path, 120) }); } catch {}
  return new NextResponse(null, { status: 204 });
}
