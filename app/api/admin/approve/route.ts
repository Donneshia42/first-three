import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { setStatus } from "@/lib/store";
import { rebuildPublic } from "@/lib/approved";
import { isAdmin, unauthorized } from "@/lib/guard";
export const dynamic = "force-dynamic";
// POST {id, action: "approve" | "reject", table?: "submissions" | "sponsor_inquiries"}
export async function POST(req: NextRequest) {
  if (!isAdmin(req)) return unauthorized();
  const b = await req.json().catch(() => ({}));
  const table = b.table === "sponsor_inquiries" ? "sponsor_inquiries" : "submissions";
  const status = table === "sponsor_inquiries" ? (b.action === "reject" ? "declined" : "contacted") : (b.action === "reject" ? "rejected" : "approved");
  const row = await setStatus(table, String(b.id || ""), status, status === "approved" ? { approved_at: new Date().toISOString() } : {});
  if (!row) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (table === "submissions") await rebuildPublic();
  if (status === "approved") { revalidatePath("/"); revalidatePath("/tools"); revalidatePath("/already-in-your-apps"); }
  return NextResponse.json({ ok: true, row });
}
