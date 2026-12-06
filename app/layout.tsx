import type { Metadata, Viewport } from "next";
import "./globals.css";
import SponsorBar from "./components/SponsorBar";
import PageView from "./components/PageView";
import { SITE } from "@/lib/data";
import { activeSponsor } from "@/lib/approved";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "First Three: your first 3 AI tools, picked for your business", template: "%s | First Three" },
  description: "Pick your business type and the apps you already use. Get a 3-tool AI starter stack and see the AI features already hiding in your apps, so you don't pay twice.",
  alternates: { canonical: "/" },
  openGraph: { siteName: "First Three", type: "website", url: "/" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#1f6f5c" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const sp = await activeSponsor();
  return (
    <html lang="en">
      <body>
        {sp ? <SponsorBar sponsored text={String(sp.tagline || sp.name)} href={`/go/${sp.slug}`} label={String(sp.cta || "Learn more")} />
            : <SponsorBar sponsored={false} text="Reach small business owners shopping for AI tools." href="/sponsor" label="Sponsor First Three from $25/week" />}
        <header className="site"><div className="wrap">
          <a className="logo" href="/">First<span>Three</span></a>
          <nav className="top"><a href="/stacks">Stacks</a><a href="/tools">Tools</a><a href="/already-in-your-apps">Already in your apps</a><a href="/submit">Suggest</a><a href="/sponsor">Sponsor</a></nav>
        </div></header>
        <main className="wrap">{children}</main>
        <footer className="site"><div className="wrap">
          <p><strong>First Three</strong> helps small businesses pick their first 3 AI tools and spot the AI they already pay for. Every tool and feature links to its source.</p>
          <p>Some links are affiliate or sponsored links; they never change which tools we pick. <a href="/privacy">Privacy</a> · <a href="/sponsor">Advertise</a> · <a href="/submit">Suggest a tool</a></p>
        </div></footer>
        <PageView />
      </body>
    </html>
  );
}
