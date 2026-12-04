# MPLDS design tokens

The website, client portal and admin console share one set of tokens in `app/globals.css`. Source files: `app/globals.css`, `app/layout.tsx`, `components/logo.tsx`, `components/header.tsx`, `components/blocks.tsx`.

Tailwind v4 is CSS-first, so tokens live in `app/globals.css` under `@theme`, not in a `tailwind.config.ts`. The website works the same way. Use the token names as Tailwind classes (`bg-paper`, `text-ink-2`, `border-line`). Never write a hex value in a component.

## Color

| Token        | Hex       | Use                                                     |
| ------------ | --------- | ------------------------------------------------------- |
| `paper`      | `#f5f5f3` | Page background (the site's theme color)                |
| `surface`    | `#ffffff` | Cards, panels, menus                                    |
| `ink`        | `#0f1115` | Headings, body text, primary buttons                    |
| `ink-2`      | `#4a4f58` | Secondary text, nav links                               |
| `ink-3`      | `#686d76` | Muted labels, meta text                                 |
| `line`       | `#e3e3df` | Borders. The site also uses `ink/15` for hairline rules |
| `night`      | `#0f1115` | Dark closing blocks                                     |
| `accent`     | `#2563c9` | Links on hover, focus ring, chart line                  |
| `navy`       | `#0e3260` | Logo wordmark                                           |
| `brand-blue` | `#2d8ad6` | Logo pixel squares, chart fill                          |
| `brand-sky`  | `#8cc4f5` | Logo squares on dark backgrounds                        |

App-only additions (the site has no status colors):

| Token                | Hex                   | Use                             |
| -------------------- | --------------------- | ------------------------------- |
| `good` / `good-soft` | `#1d7a46` / `#e6f2ea` | Up trends, healthy, done        |
| `warn` / `warn-soft` | `#8a5a00` / `#fbf1dc` | Yellow health, waiting          |
| `bad` / `bad-soft`   | `#b42318` / `#fbe9e7` | Down trends, red health, urgent |
| `note` / `note-line` | `#fff6cc` / `#ecd97a` | Internal notes (admin only)     |

## Type

- **Sans:** Geist (`next/font/google`, variable `--font-geist`). Body and UI.
- **Serif:** Instrument Serif italic (`--font-instrument`). One accent word in a big headline, class `.serif`.
- **Logo:** Montserrat 700/800 (`--font-montserrat`). Only the wordmark.
- Headings: weight 600, letter-spacing `-0.035em`, line-height `1.02`.
- Site scale: page H1 `clamp(2.6rem, 7.5vw, 6rem)`, section H2 `clamp(2.2rem, 5vw, 4rem)`, intro `text-lg md:text-xl`, body `17px`, nav `15px`, meta `13px`.
- Portal uses a smaller H1 (`clamp(2rem, 5vw, 3.25rem)`) since it is an app, not a landing page. Admin ("work mode", class `.work-mode`) uses 14px base, 13px tables, tabular numbers (`.tnum`).

## Shape and spacing

- Max content width `max-w-7xl` with `px-5 md:px-8` (component `Wrap`).
- Buttons are full pills (`rounded-full`), exactly as on the site.
- Menus and panels `rounded-2xl`, large cards `rounded-[24px]` (`--radius-card`), dark closing block `rounded-[32px]`.
- Shadow only on floating menus: `--shadow-pop`. Sticky header uses a hairline shadow (`--shadow-hairline`).
- Lists are "spec-sheet" style: term on the left, detail on the right, `border-ink/15` hairline rules (component `SpecList` on the site).

## Buttons (from `components/blocks.tsx`)

- **Primary ("Get a quote"):** `rounded-full bg-ink text-white px-7 py-4 text-[16px] font-medium`, lifts `-translate-y-0.5` on hover. Header version is `px-5 py-2.5 text-[15px]`.
- **Secondary / phone (ghost):** `rounded-full border border-ink/20 text-ink`, on hover fills `bg-ink text-white`.
- **On dark:** primary becomes `bg-white text-ink`, ghost becomes `border-white/30 text-white`.
- **Nav link:** `rounded-full px-4 py-2 text-[15px] text-ink-2 hover:bg-black/5`.

## Logo

`components/logo.tsx` is the site's `Logo` component, used by the portal and admin too: "MPL" in Montserrat 800 with the pixel squares traced from `mplds.png`, and "Digital / Services" stacked beside it. The raster original is in `public/mplds.png`, the app icon in `app/icon.svg`. Both came from the site repo.

## Focus and motion

- Focus ring: `2px solid accent`, offset 3px, on every focusable element.
- `prefers-reduced-motion` turns off all animation.
