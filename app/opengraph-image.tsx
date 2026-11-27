import { ImageResponse } from "next/og";

export const alt = "MPL Digital Services, web design and digital services in Marlboro, NJ";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "#0e3260", color: "#fff", fontFamily: "sans-serif" }}>
        <div style={{ fontSize: 30, color: "#8cc4f5", fontWeight: 700 }}>MPL Digital Services · Marlboro, NJ</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 92, fontWeight: 800, letterSpacing: -3, lineHeight: 1.05 }}>Need a website in Marlboro?</div>
          <div style={{ fontSize: 92, fontWeight: 800, letterSpacing: -3, lineHeight: 1.05, color: "#ff8a5c" }}>I&apos;ll build it.</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 32 }}>
          <span>Websites · Apps · Social media · AI help</span>
          <span style={{ background: "#d9481f", padding: "8px 20px", fontWeight: 800 }}>(732) 533-8578</span>
        </div>
      </div>
    ),
    size,
  );
}
