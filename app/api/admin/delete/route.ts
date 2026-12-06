import { NextRequest, NextResponse } from "next/server";
import { remove, TABLES, TableName } from "@/lib/store";
import { rebuildPublic } from "@/lib/approved";
import { isAdmin, unauthorized } from "@/lib/guard";
export const dynamic = "force-dynamic";
// POST {table, id} permanently deletes one row (spam, test data).
export async function POST(req: NextRequest) {
  if (!isAdmin(req)) return unauthorized();
  const b = await req.json().catch(() => ({}));
  if (!TABLES.includes(b.table)) return NextResponse.json({ error: "bad table" }, { status: 400 });
  const ok = await remove(b.table as TableName, String(b.id || ""));
  if (b.table === "submissions" || b.table === "sponsor_weeks") await rebuildPublic();
  return NextResponse.json({ ok });
}
