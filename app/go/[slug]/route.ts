import { NextRequest, NextResponse, after } from "next/server";
import { allTools, sponsorWeeks } from "@/lib/approved";
import { insert, logError } from "@/lib/store";

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug.toLowerCase().slice(0, 80);
  let target: string | undefined; let kind = "tool";
  try {
    const tool = (await allTools()).find((t) => t.slug === slug);
    if (tool) target = tool.affiliate || tool.url;
    else {
      const sp = (await sponsorWeeks()).find((w) => w.slug === slug && w.url);
      if (sp) { target = String(sp.url); kind = "sponsor"; }
    }
  } catch (e) { await logError("go", e, { slug }); }
  if (!target || !/^https?:\/\//.test(target)) return NextResponse.redirect(new URL("/tools", req.url), 302);
  const ua = req.headers.get("user-agent") || "";
  if (!/bot|crawl|spider|preview|headless/i.test(ua)) {
    const ref = (req.headers.get("referer") || "").slice(0, 200);
    after(() => insert("sponsor_clicks", { slug, kind, ref }).catch((e) => logError("go-log", e)));
  }
  const res = NextResponse.redirect(target, 302);
  res.headers.set("x-robots-tag", "noindex");
  res.headers.set("cache-control", "no-store");
  return res;
}
