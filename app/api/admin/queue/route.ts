import { NextRequest, NextResponse } from "next/server";
import { all } from "@/lib/store";
import { isAdmin, unauthorized } from "@/lib/guard";
export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) {
  if (!isAdmin(req)) return unauthorized();
  const [subs, inq] = await Promise.all([all("submissions"), all("sponsor_inquiries")]);
  return NextResponse.json({ pending_submissions: subs.filter((s) => s.status === "pending"), new_sponsor_inquiries: inq.filter((s) => s.status === "new") });
}
