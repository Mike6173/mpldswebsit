import { ImageResponse } from "next/og";

export const alt = "MPL Digital Services, web design and digital services in Marlboro, NJ";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "#f5f5f3", color: "#0f1115", fontFamily: "sans-serif" }}>
        <div style={{ fontSize: 30, color: "#868b94", fontWeight: 600 }}>MPL Digital Services · Marlboro, NJ</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 92, fontWeight: 800, letterSpacing: -3, lineHeight: 1.05 }}>Web design for small businesses</div>
          <div style={{ fontSize: 92, fontWeight: 800, letterSpacing: -3, lineHeight: 1.05, color: "#4a4f58", fontStyle: "italic" }}>in Marlboro, NJ.</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 32 }}>
          <span>Websites · Apps · Social media · AI help</span>
          <span style={{ background: "#0f1115", color: "#fff", padding: "10px 26px", borderRadius: 999, fontWeight: 600 }}>(732) 533-8578</span>
        </div>
      </div>
    ),
    size,
  );
}
