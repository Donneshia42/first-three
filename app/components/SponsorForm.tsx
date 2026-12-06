"use client";
import { useState } from "react";
export default function SponsorForm() {
  const [state, setState] = useState<"idle" | "busy" | "ok" | "err">("idle");
  const [msg, setMsg] = useState("");
  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("busy");
    const body = Object.fromEntries(new FormData(e.currentTarget).entries());
    const r = await fetch("/api/sponsor-inquiry", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (r.ok) { setState("ok"); setMsg("Got it. We'll reply within 2 business days."); } else { setState("err"); setMsg(j.error || "Something went wrong."); }
  }
  if (state === "ok") return <p className="msg">{msg}</p>;
  return (
    <form onSubmit={onSubmit} className="card">
      <div className="f"><label htmlFor="name">Your name</label><input id="name" name="name" required maxLength={100} /></div>
      <div className="f"><label htmlFor="email">Work email</label><input id="email" name="email" type="email" required /></div>
      <div className="f"><label htmlFor="company">Product / company</label><input id="company" name="company" required maxLength={120} /></div>
      <div className="f"><label htmlFor="url">Website</label><input id="url" name="url" type="url" placeholder="https://" /></div>
      <div className="f"><label htmlFor="interest">Interested in</label><select id="interest" name="interest"><option>Featured spot in a stack + newsletter slot</option><option>Newsletter slot only</option><option>Sponsor bar</option><option>Not sure yet</option></select></div>
      <div className="f"><label htmlFor="message">Anything else?</label><textarea id="message" name="message" maxLength={1000} /></div>
      <input className="hp" tabIndex={-1} autoComplete="off" name="website" aria-hidden="true" />
      <button className="btn" disabled={state === "busy"}>{state === "busy" ? "Sending..." : "Get in touch"}</button>
      {state === "err" && <p className="msg err">{msg}</p>}
    </form>
  );
}
