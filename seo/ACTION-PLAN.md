# MPLDS 30-Day Action Plan (from Nov 26, 2026)

## Settled

- Same system as Aqua-Pro and VS Home: VS Home layout with MPLDS colors (navy logo, orange accent), town pages, markdown guides, first-party tracking, dashboard, IndexNow.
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

## Open questions for Mike

- Can customers text (732) 533-8578? If yes, add "Call or text" and a text link like VS Home.
- Is meeting in person around Monmouth County something you want to promise on every town page? (Currently yes.)
- Daily automated SEO check-in is set up (scheduled task `mplds-seo-daily`, about 9:30 AM, since Nov 27, 2026). Runs only while the Claude app is open; missed runs start on next launch.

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
