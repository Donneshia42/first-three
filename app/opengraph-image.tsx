import { ImageResponse } from "next/og";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "First Three: your first 3 AI tools, picked for your business";
export default function OG() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#fbfaf7", color: "#17202a", fontFamily: "sans-serif" }}>
      <div style={{ fontSize: 40, fontWeight: 800, color: "#1f6f5c" }}>First Three</div>
      <div style={{ fontSize: 72, fontWeight: 800, lineHeight: 1.1, marginTop: 20 }}>Your first 3 AI tools, picked for your kind of business.</div>
      <div style={{ display: "flex", gap: 16, marginTop: 40 }}>
        {["1", "2", "3"].map((n) => <div key={n} style={{ width: 80, height: 80, borderRadius: 40, background: "#1f6f5c", color: "#fff", fontSize: 40, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{n}</div>)}
        <div style={{ fontSize: 32, color: "#5b6672", display: "flex", alignItems: "center", marginLeft: 16 }}>+ the AI already inside your apps</div>
      </div>
    </div>, size);
}
