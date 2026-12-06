"use client";
import { useState } from "react";
import type { App } from "@/lib/data";
export default function SubmitForm({ apps, categories }: { apps: App[]; categories: string[] }) {
  const [kind, setKind] = useState<"tool" | "feature">("tool");
  const [state, setState] = useState<"idle" | "busy" | "ok" | "err">("idle");
  const [msg, setMsg] = useState("");
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("busy");
    const body = Object.fromEntries(new FormData(e.currentTarget).entries());
    const r = await fetch("/api/submit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...body, kind }) });
    const j = await r.json().catch(() => ({}));
    if (r.ok) { setState("ok"); setMsg("Thanks! It's in the review queue. We check every suggestion before it goes live."); } else { setState("err"); setMsg(j.error || "Something went wrong."); }
  }
  if (state === "ok") return <p className="msg">{msg}</p>;
  return (
    <form onSubmit={onSubmit} className="card">
      <div className="f chips">
        <button type="button" className="chip" aria-pressed={kind === "tool"} onClick={() => setKind("tool")}>Suggest a tool</button>
        <button type="button" className="chip" aria-pressed={kind === "feature"} onClick={() => setKind("feature")}>Report a new built-in AI feature</button>
      </div>
      {kind === "feature" && <div className="f"><label htmlFor="app">Which app?</label><select id="app" name="app" required>{apps.map((a) => <option key={a.key} value={a.key}>{a.name}</option>)}<option value="other">Other</option></select></div>}
      <div className="f"><label htmlFor="name">{kind === "tool" ? "Tool name" : "Feature name"}</label><input id="name" name="name" required maxLength={100} /></div>
      <div className="f"><label htmlFor="url">{kind === "tool" ? "Website" : "Link to the announcement or help page"}</label><input id="url" name="url" type="url" required placeholder="https://" /></div>
      {kind === "tool" && <div className="f"><label htmlFor="category">Category</label><select id="category" name="category">{categories.map((c) => <option key={c}>{c}</option>)}<option>Other</option></select></div>}
      <div className="f"><label htmlFor="description">What does it do for a small business?</label><textarea id="description" name="description" required maxLength={600} /></div>
      <div className="f"><label htmlFor="email">Your email (optional, only if we have questions)</label><input id="email" name="email" type="email" /></div>
      <input className="hp" tabIndex={-1} autoComplete="off" name="website" aria-hidden="true" />
      <button className="btn" disabled={state === "busy"}>{state === "busy" ? "Sending..." : "Send for review"}</button>
      {state === "err" && <p className="msg err">{msg}</p>}
    </form>
  );
}
