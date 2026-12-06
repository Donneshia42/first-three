import { NextRequest, NextResponse } from "next/server";
import { recordPageview, logError } from "@/lib/store";
export async function POST(req: NextRequest) {
  try {
    const { path } = await req.json();
    const p = String(path || "/").split("?")[0].slice(0, 120);
    if (p.startsWith("/")) await recordPageview(p);
  } catch (e) { await logError("pv", e); }
  return new NextResponse(null, { status: 204 });
}
