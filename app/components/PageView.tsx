"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
export default function PageView() {
  const path = usePathname();
  useEffect(() => {
    if (/bot|crawl|spider|headless/i.test(navigator.userAgent)) return;
    const body = JSON.stringify({ path });
    if (navigator.sendBeacon) navigator.sendBeacon("/api/pv", new Blob([body], { type: "application/json" }));
    else fetch("/api/pv", { method: "POST", body, headers: { "content-type": "application/json" }, keepalive: true });
  }, [path]);
  useEffect(() => {
    const onErr = (e: ErrorEvent) => fetch("/api/error", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ where: "client", message: e.message, path: location.pathname }) }).catch(() => {});
    window.addEventListener("error", onErr);
    return () => window.removeEventListener("error", onErr);
  }, []);
  return null;
}
