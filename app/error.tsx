"use client";
import { useEffect } from "react";
export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => { fetch("/api/error", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ where: "boundary", message: error.message, path: location.pathname }) }).catch(() => {}); }, [error]);
  return <section className="hero"><h1>Something broke.</h1><p>It's been logged. <button className="btn" onClick={reset}>Try again</button></p></section>;
}
