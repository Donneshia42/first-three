import { NextRequest, NextResponse } from "next/server";
import { all, TABLES, TableName } from "@/lib/store";
import { isAdmin, unauthorized } from "@/lib/guard";
export const dynamic = "force-dynamic";
// GET ?table=signups&days=30 raw rows (export, cleanup). Each call uses Blob list/get operations, so use sparingly.
export async function GET(req: NextRequest) {
  if (!isAdmin(req)) return unauthorized();
  const table = req.nextUrl.searchParams.get("table") as TableName;
  if (!TABLES.includes(table)) return NextResponse.json({ error: "bad table", tables: TABLES }, { status: 400 });
  const days = Number(req.nextUrl.searchParams.get("days") || 0) || undefined;
  return NextResponse.json({ table, rows: await all(table, days, 1000) });
}
