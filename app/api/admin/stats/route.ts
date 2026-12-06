import { NextRequest, NextResponse } from "next/server";
import { all, backend, pageviewTotals, pendingPageviews } from "@/lib/store";
import { isAdmin, unauthorized } from "@/lib/guard";
import { FEATURES, TOOLS, STACKS } from "@/lib/data";
export const dynamic = "force-dynamic";
export async function GET(req: NextRequest) {
  if (!isAdmin(req)) return unauthorized();
  const days = Math.min(Number(req.nextUrl.searchParams.get("days") || 30), 365);
  const [pv, su, subs, clicks, errs] = await Promise.all([all("pageviews", days), all("signups"), all("submissions"), all("sponsor_clicks", days), all("errors", 7)]);
  const pvt = pageviewTotals(pv);
  const clicksBySlug: Record<string, number> = {};
  for (const c of clicks) clicksBySlug[String(c.slug)] = (clicksBySlug[String(c.slug)] || 0) + 1;
  return NextResponse.json({
    backend, days,
    pageviews: { total: pvt.total, top: Object.entries(pvt.byPath).sort((a, b) => b[1] - a[1]).slice(0, 25), unflushed_this_instance: pendingPageviews() },
    signups: { total: su.length, last_days: su.filter((s) => s.created_at >= new Date(Date.now() - days * 864e5).toISOString()).length, resend_failures: su.filter((s) => s.resend_error).length },
    submissions: { pending: subs.filter((s) => s.status === "pending").length, approved: subs.filter((s) => s.status === "approved").length, rejected: subs.filter((s) => s.status === "rejected").length },
    clicks: { total: clicks.length, by_slug: Object.entries(clicksBySlug).sort((a, b) => b[1] - a[1]) },
    content: { tools: TOOLS.length, features: FEATURES.length, stacks: STACKS.length },
    errors_last_7d: errs.slice(0, 50),
  });
}
