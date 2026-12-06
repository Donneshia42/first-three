import { NextRequest, NextResponse } from "next/server";
import { all } from "@/lib/store";
import { isAdmin, unauthorized } from "@/lib/guard";
export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) {
  if (!isAdmin(req)) return unauthorized();
  const rows = await all("searches", 90);
  const counts: Record<string, number> = {};
  for (const r of rows) counts[String(r.q)] = (counts[String(r.q)] || 0) + 1;
  return NextResponse.json({ zero_result_searches: Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([q, n]) => ({ q, n })) });
}
