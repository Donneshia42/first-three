"use client";
import { useState } from "react";
export default function Signup({ compact = false }: { compact?: boolean }) {
  const [state, setState] = useState<"idle" | "busy" | "ok" | "err">("idle");
  const [msg, setMsg] = useState("");
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setState("busy");
    const r = await fetch("/api/signup", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: fd.get("email"), website: fd.get("website"), source: location.pathname }) });
    const j = await r.json().catch(() => ({}));
    if (r.ok) { setState("ok"); setMsg("You're in. First email lands Tuesday."); } else { setState("err"); setMsg(j.error || "Something went wrong. Try again?"); }
  }
  return (
    <div className="card signup" id="newsletter">
      {!compact && <h3>One new AI starter stack every Tuesday</h3>}
      <p className="muted small" style={{ marginTop: 0 }}>Plus the week's new AI features hiding in apps you already pay for. Free, 2-minute read, unsubscribe anytime.</p>
      {state === "ok" ? <p className="msg">{msg}</p> : (
        <form onSubmit={onSubmit}>
          <input type="email" name="email" required placeholder="you@yourbusiness.com" aria-label="Email address" />
          <input className="hp" tabIndex={-1} autoComplete="off" name="website" aria-hidden="true" />
          <button className="btn" disabled={state === "busy"}>{state === "busy" ? "Adding..." : "Get the Tuesday email"}</button>
        </form>
      )}
      {state === "err" && <p className="msg err">{msg}</p>}
    </div>
  );
}
