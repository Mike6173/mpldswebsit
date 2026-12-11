# MPLDS 30-Day Action Plan (from Nov 26, 2026)

## Settled

- Same SEO system as Aqua-Pro: town pages, county hubs, industry pages, markdown guides, first-party tracking, dashboard, daily robot (Vercel Cron), IndexNow, daily Search Console routine (seo/GSC-PLAYBOOK.md), listings kit (seo/listings-kit.md). Design is its own light Ramotion-style look (see BRIEF corrections).
- Goal is a handful of local clients, not volume. Marlboro first, then the 6 neighboring towns.
- $0 spend. Organic SEO and Google Business Profile only.

## Week 1 (setup)

| Item | Owner |
|---|---|
| Ship the rebuild | Claude (needs Mike's OK to push live) |
| Create free Neon database in Vercel and connect it to this project (adds DATABASE_URL) | Mike approves, Claude can walk through it |
| Set DASHBOARD_PASSWORD in Vercel, then redeploy | Mike picks the password |
| Turn on Vercel Web Analytics (free) | Mike or Claude with OK |
| Google Search Console: URL-prefix property, verify with meta tag, submit sitemap.xml | Mike signs in, Claude adds the tag |
| Ping IndexNow with all URLs after launch | Claude |
| Open the site once with ?team=1 on Mike's phone and laptop | Mike |

## Week 2 to 4

| Item | Owner |
|---|---|
| Create Google Business Profile: category Website designer, service area = 7 towns, link with ?utm_source=gbp | Mike (verification needs him) |
| Ask 3 to 5 past clients for a Google review once the profile is live | Mike |
| Add a real photo of Mike to About and the guide byline | Mike sends photo |
| 1 to 2 new guides per week from Search Console gaps | Claude |
| Request indexing for new pages in Search Console (about 10 a day) | Claude via Chrome |
| Export Search Console baseline after 2 to 3 weeks of data | Claude |

## Status vs the Aqua-Pro setup (Nov 28, 2026)

| Piece | Aqua-Pro | MPLDS |
|---|---|---|
| Town, county, service, industry pages + schema + llms.txt | Done | Done (75 URLs) |
| Search Console verified, sitemap, indexing requests | Done | Done, about 8 requests a day by the daily task |
| IndexNow | Done | Done |
| Daily SEO task with GSC routine | Done | Done (upgraded Nov 28 to the full Aqua-Pro routine) |
| Daily robot (page checks, PageSpeed) | Done | Live Nov 28, 2026 (runs 12:00 UTC daily) |
| Tracking database + /dashboard | Done | Live Nov 28, 2026: Neon `mplds-db`, FREE plan (free_v3), DASHBOARD_PASSWORD + CRON_SECRET set in Vercel |
| Bing Webmaster Tools | Done | To do: one-click import from Search Console (Mike signs in) |
| Google Business Profile + reviews | 5.0 stars, 44 reviews | To do (Mike) |
| Listings (Bing Places, Apple, Yelp, Facebook...) | Partly | To do, copy from seo/listings-kit.md |
| Search Console baseline + 13-week forecast | Done | After 14 days of data (about Dec 11) |
| Links from other sites | 14 linking sites | To do: footer credit on client sites (ask each client) |

## Open questions for Mike

- Can customers text (732) 533-8578? If yes, add "Call or text" and a text link like VS Home.
- Is meeting in person around Monmouth County something you want to promise on every town page? (Currently yes.)
- Daily automated SEO check-in is set up (scheduled task `mplds-seo-daily`, about 9:30 AM, since Nov 27, 2026). Runs only while the Claude app is open; missed runs start on next launch.

## Strategy shift (Nov 30, 2026): services first, places second

Mike's call, backed by the first Search Console data: people hiring a web designer mostly don't care which town the designer is in. Town-level searches ("web design manalapan nj") are rare; county searches ("web design monmouth county nj") are real and were the first queries we got; service and question searches ("social media automation for small business", position 11) work with no place at all.

- **Stop adding town pages** unless Search Console shows real impressions for a town. Keep all existing ones (never delete pages with impressions).
- **Grow service and topic pages**: one page per thing people actually type in. Focus pages live at /services/<slug> (lib/services.ts FOCUS_PAGES), linked from the menu, footer, /services and their main service page.
- **Grow guides** that answer owner questions (new business, cost, platforms, AI, social media). 1 to 2 a week.
- County hubs and the Google Business Profile carry the local side.

Focus pages live Nov 30, 2026: small-business-website-design, new-business-website, website-redesign, affordable-website-design, business-automation. Retargeted: social-media (title now "for Small Businesses"), tech-consulting (title now "AI Automation & Tech Help for Small Businesses").

Next candidates (only when the data or Mike confirms the service): WordPress / Shopify / Squarespace / Wix designer pages, website maintenance, landing pages, Google Business Profile setup service, AI chatbot for a website, a "how much does a website cost" guide (needs Mike's real price ranges).

## Page strategy (added Nov 27, 2026)

Three page families, each aimed at a different kind of search. All linked from the menu, footer, sitemap and llms.txt.

| Family | URL | Target searches | Count |
|---|---|---|---|
| Town pages | /locations/<town>-nj | "web design [town] nj", "website designer near me" | 41 towns |
| County hubs | /locations/<county>-county-nj | "web design monmouth county", "middlesex county web designer" | 3 |
| Industry web design | /services/web-design/<industry> | "water restoration web design", "window cleaning website design", "cleaning company website" | 7 |
| Industry social media | /services/social-media/<industry> | "social media for window cleaning", "social media for restaurants" | 6 |

Rules for these pages:
- Every town page has its own true local detail (roads, landmarks, sections of town). No copy-paste pages. Google ignores thin, duplicate location pages.
- Industry pages only describe what is visible on the real client sites. Social media pages do not claim Mike ran a client's social media.
- Internal links: each town links to 6 nearby towns, its county hub, industry pages and guides. Each industry page links to the other industries, its web or social twin, and town pages.
- Once Search Console has 3 to 4 weeks of data: rewrite titles on pages with impressions but no clicks, and add towns that show up in queries but don't have a page yet. Never delete a page that has impressions.
- Ask Mike which client sites also got social media work from him. If any did, say so on that social media page.

## 13-week forecast (set Dec 11, 2026, baseline in seo/gsc/2026-12-11/)

Weekly numbers (last 7 days in Search Console) at each checkpoint. These are estimates from 2 weeks of data, not promises. Baseline week: 1,460 impressions, 1 click, 18 queries in the top 10.

| Checkpoint | Case | Impressions a week | Clicks a week | Queries in top 10 |
|---|---|---|---|---|
| Jan 8, 2027 (week 4) | Conservative | 1,500 | 1 | 20 |
| | Expected | 2,500 | 6 | 30 |
| | Strong | 3,500 | 12 | 45 |
| Feb 5, 2027 (week 8) | Conservative | 2,000 | 3 | 25 |
| | Expected | 4,000 | 15 | 50 |
| | Strong | 7,000 | 40 | 90 |
| Mar 12, 2027 (week 13) | Conservative | 2,500 | 5 | 30 |
| | Expected | 5,500 | 30 | 70 |
| | Strong | 10,000 | 80 | 140 |

Calls and quote requests from search by week 13 (total): conservative 0 to 1, expected 2 to 4, strong 6 or more. Strong needs the Google Business Profile verified, a few reviews and some links from client sites. About a third of impressions today come from the Google listing guide, which is national traffic and unlikely to turn into calls.

Reports compare each week with the expected row (straight line between checkpoints) and say ahead, on track or behind.
