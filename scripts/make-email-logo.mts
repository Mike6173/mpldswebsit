// One-off: renders the MPL logo (same shapes as components/logo.tsx) to a PNG
// for email headers, since email clients can't use web fonts or inline SVG.
// Run: pnpm tsx scripts/make-email-logo.mts
import { writeFileSync } from "node:fs";
import { ImageResponse } from "next/og";
import { createElement as h } from "react";

const font = async (w: number) =>
  (await fetch(`https://cdn.jsdelivr.net/fontsource/fonts/montserrat@latest/latin-${w}-normal.ttf`)).arrayBuffer();

const squares: [number, number, number][] = [
  [782, 210, 28], [730, 264, 36], [818, 262, 30], [664, 290, 38], [780, 327, 26],
  [720, 349, 36], [662, 370, 38], [770, 380, 26], [720, 420, 30], [640, 430, 38],
];

const S = 4; // render at 4x for sharp display at 1x width 250
const base = 26 * S; // matches the site's header logo size ratio
const navy = "#0e3260";

const img = new ImageResponse(
  h("div", { style: { display: "flex", alignItems: "center", width: "100%", height: "100%", background: "#ffffff", fontFamily: "Montserrat", color: navy, padding: `${18 * S}px ${4 * S}px 0` } },
    h("div", { style: { display: "flex", position: "relative", fontSize: base * 2.1, fontWeight: 800, letterSpacing: -0.03 * base * 2.1, paddingRight: 0.55 * base * 2.1, lineHeight: 1 } },
      "MPL",
      h("svg", { viewBox: "636 206 216 266", width: 0.78 * base * 2.1, height: 0.78 * base * 2.1 * (266 / 216), style: { position: "absolute", right: 0, top: -0.32 * base * 2.1 } },
        ...squares.map(([x, y, s]) => h("rect", { key: `${x}`, x, y, width: s, height: s, fill: "#2d8ad6" })))),
    h("div", { style: { display: "flex", flexDirection: "column", marginLeft: 0.4 * base, fontSize: 0.66 * base * 2.1 * 0.5, fontWeight: 700, letterSpacing: 0.06 * base * 0.7, lineHeight: 1.08 } },
      h("span", null, "DIGITAL"), h("span", null, "SERVICES"))),
  { width: 250 * S, height: 84 * S, fonts: [{ name: "Montserrat", data: await font(800), weight: 800 }, { name: "Montserrat", data: await font(700), weight: 700 }] },
);
writeFileSync("public/email/logo.png", Buffer.from(await img.arrayBuffer()));
console.log("wrote public/email/logo.png");
