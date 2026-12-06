"use client";
import { useEffect, useState } from "react";
export default function SponsorBar({ text, href, label, sponsored }: { text: string; href: string; label: string; sponsored: boolean }) {
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(localStorage.getItem("ft_sbar_closed") !== href); }, [href]);
  if (!open) return null;
  return (
    <div className="sbar" role="region" aria-label="Sponsor">
      <div className="wrap">
        <span>{sponsored && <strong>Sponsor: </strong>}{text} <a href={href} rel={sponsored ? "sponsored noopener" : undefined}>{label} →</a></span>
        <button aria-label="Close sponsor bar" onClick={() => { localStorage.setItem("ft_sbar_closed", href); setOpen(false); }}>×</button>
      </div>
    </div>
  );
}
