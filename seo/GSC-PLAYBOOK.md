# Search Console playbook (same routine as Aqua-Pro)

Property: Domain property, `resource_id=sc-domain%3Ampldigitalservices.com`. Verified by DNS TXT in Vercel on Nov 27, 2026. Sitemap submitted the same day (74 pages, now 75).

Aqua-Pro went from 1,660 impressions a week (position 39) to 15,000+ a week in about 6 weeks with this exact routine. Expect MPLDS to start slower: the site is 2 days old in Google, there is no Google Business Profile yet, and "web design" is a smaller search than "water damage".

## Stages

| Stage | When | What it looks like | What we do |
|---|---|---|---|
| Getting indexed | Week 1 to 2 | 0 to a few impressions a day. Indexing report says "Processing". | Request indexing about 8 pages a day. Ping IndexNow on every deploy. |
| Google testing pages | Week 2 to 6 | Impressions climb, positions 30 to 60, almost no clicks. | Export a baseline. Start the striking-distance routine below. |
| Ranking | Week 6+ | Town and industry pages reach 8 to 20. | Work positions 11 to 20 every day until they hit page 1. |

## The routine

### Every day (scheduled task `mplds-seo-daily`)
1. **Performance > 28 days > Queries > 500 rows.** Set rows per page to 500, read the table with javascript (`tr` > `td`: query, clicks, impressions, CTR, position). Dedupe by query (the page sometimes holds two tables). Bucket by position. "Striking distance" = position 4 to 20 with 8+ impressions.
2. **Map each cluster to its page.** URL params: `breakdown=page&query=*marlboro` (contains) or `query=!web%20design%20marlboro%20nj` (exact). Always check by page before calling something "page 2": the query view and the page view can disagree.
3. **Act on the top cluster** (one or two a day):
   - Wording: if people search "website designer", "web developer", "website builder", "small business website", use those words naturally in the title, H1 area or a section.
   - Places: if queries name a neighborhood or nearby town (Morganville, Wickatunk, Englishtown), add it to that town's `includes` in `lib/town-data.ts`.
   - Towns with no page: if a town gets impressions only on a county page, build a real town page (true local detail, 3 FAQs). Never a town x service grid.
   - Thin pages: a town page that exists but gets none of its town's impressions needs the full treatment (4 real paragraphs, includes, FAQs, its own title).
   - Links: link the page from stronger pages (homepage town list, county page, related guides).
4. **Request indexing** for anything changed (max about 8 a day; the quota is shared with manual requests).
5. **Compare like with like:** same pages, same length of time, before and after. Never judge today or yesterday (incomplete). Check whether a Google core update is running before calling a drop.

### Every week
- Indexing > Pages: "Crawled, currently not indexed" and "Discovered, currently not indexed". Improve real pages there and request again.
- Links: count of linking sites. Goal: up every week (client footer links, listings).
- Core Web Vitals and HTTPS: fix anything red.
- Lighthouse on Mondays (home, one town page, one industry page).

### Every 2 weeks
- Check CTR on pages whose titles changed. Revert any that lost position.

## Report rows (every report)
Impressions, clicks, CTR, average position (7 and 28 days, vs previous), **queries in top 10**, **queries at 11 to 20**, pages indexed vs not indexed.

## What we learned (add a dated line after each study session)
- 2026-12-26: Count links before blaming them: Freehold is linked from all 86 other pages and was still not indexed, so thin text was the better thing to fix. A burst of guide pageviews within a minute, each with a new visitor id, is a bot. When the URL has num_of_days=7 the report now runs through yesterday, so the newest days may still change.
- 2026-12-23: "Request indexing" can take over 50 seconds now. Leaving the page early cancels it, so wait 70 seconds and look for "Indexing requested". An unindexed page can go backwards, from "Discovered" to "unknown to Google" (Freehold), so repeat requests are not enough. Town pages can pull "[town] seo" searches even when the page never explains SEO (Old Bridge, Toms River), so check for that wording. The biggest query of a week can be a town outside our area (Mahwah).
- 2026-12-22: `&page=*slug` with `breakdown=query` lists every search a page shows up for, a quick way to find pages that never use the words people type (the store page said "E-commerce", searchers type "ecommerce website design"). "Near me" searches land on New Brunswick and Monmouth County (15 to 18). In AI style searches we are not mentioned at all: BBB, Clutch, Semrush and DesignRush are what gets cited, and MWD Websites is the main local competitor. Lighthouse runs show up as direct visits in our own tracking, so discount them.
- 2026-12-21: The performance page ignores `compare_date` in the URL, but `start_date=YYYYMMDD&end_date=YYYYMMDD` works for the previous week, and `&query=*word&breakdown=page` shows which pages a word's searches land on. All 427 query rows (with position) are in the DOM at once, so count top 10 and 11 to 20 with javascript instead of paging. The auto mode check now wants a screenshot of the Search Console overview before clicking the inspection box, so take one (scale 0.3) after each reload.
- 2026-12-19: The sitemap gave 77 of 86 pages the build time as their last changed date, so every deploy claimed the whole site changed. Only give lastmod to pages with a real edit date (guides). Check the www redirect code too: it was a 307 (temporary) set in Vercel, not in the app.
- 2026-12-18: First form came from Google through the Monmouth County page, then pricing, portfolio and the small business website page. Our own events table shows a lead a day or two before Search Console can show the click. A fixed "More guides" list (newest three) starves older guides of links; rotate it. Two of four social media trade pages got indexed two days after the Dec 16 request and the Dec 17 text work.
- 2026-12-17: Pages that stay out of Google can be thin as well as badly linked. Comparing each page's text with the rest of the site (5 word runs found nowhere else) put the social media trade pages last, and four of those six were the ones not indexed. Yesterday's indexing requests had not worked after one day. Middlesex County searches mostly show the Monroe Township page, so check by page before editing the county page.
- 2026-12-16: Don't trust an old "all pages indexed" note. Open Indexing > Pages > "Discovered, currently not indexed" each week and inspect what is listed: Freehold and four social media trade pages were still out. Check that every hub page links to its child pages (the social media page did not).
- 2026-12-15: Search Console data now ends Dec 13 (about a 2 day lag). Leaving pages alone for 2 weeks after a title or copy change keeps the test clean, so quiet days with no shipping are fine.
- 2026-12-14: Check guide titles against each other before writing a new one: two guides on the same Facebook question (Nov 29 and Nov 30) split its impressions. On county pages, "website design" wording is what Middlesex searchers type (11 to 13, close to page 1).
- 2026-12-12: Request indexing worked 4 times in a row with no quota error the day after a 6-request day, so the quota is not a simple daily count. Waits over 10 seconds fail inside browser_batch, so chain several 10 second waits. Searches for towns outside our area (Mahwah, Marlton, Millburn) show up in the 7-day table; ignore them.
- 2026-12-11: First Search Console click (homepage). To save a whole table, set the report to 28 days, write the rows into a plain article element with javascript (innerHTML is blocked, use textContent and replaceChildren, strip odd characters or the result is blocked) and read it with get_page_text: all rows come through. SEO wording searches ("seo company monroe township nj") reach town pages at 10 to 15. "web design millburn nj" (Essex County) lands on the Millstone page, so ignore it.
- 2026-12-07: First Google Search visits showed up in our own tracking (6 pageviews Dec 6) two days before Search Console can show the click, so check the `events` source column for early proof. The Indexing > Pages "Crawled, currently not indexed" count (99) is almost all Next.js script and font files; only count real page URLs. The request quota was gone at the first request after a 4-request day, so the window is longer than a simple daily reset.
- 2026-12-06: First striking-distance query was a town plus "affordable" ("affordable web design new brunswick nj", 8 at 18), the same shape as Point Pleasant, so town plus price words is the pattern to watch. Every town page has now been inspected; only Jackson, Monroe Township and Spotswood were still out. The events table uses `ts` and `visitor` (not created_at / visitor_id) and has a ready `source` column. Clicking the rows-per-page menu can knock the Chrome tab out of the MCP group; the table loads all rows without it.
- 2026-12-05: A town page that is not indexed loses its town's searches to a service page ("affordable web design point pleasant nj" went to /services/affordable-website-design while the Point Pleasant page sat in "Discovered, currently not indexed"). When a town query lands on a service page, inspect the town page first. The request quota looks like a rolling 24 hours: only 2 requests worked the morning after a 7-request day. Inspect without requesting first; most remaining town pages were already indexed. The "Indexing requested" text is not in innerText, use textContent.
- 2026-12-04: Impressions went from 78 to 283 in one data refresh, with 120 queries. People type "website designer" more than "web designer" (12 + 7 impressions at 35 on the guide), so match that wording. Indexing > Pages refreshed for the first time (Nov 29 data): 49 indexed. The batch routine "reload overview, wait 7 s, click (730, 31), type, Return, wait 14 s, read text for URL is on Google" worked 8 times in a row with no failures.
- 2026-12-02: A guide can pull a whole cluster of question searches: the Google Business Profile guide got 13 impressions from about 12 "create a business listing on Google" variants, so titles should use the words owners type, not the product name. Typing a URL into the inspection box right after a "Request indexing" dialog silently fails (shows the old URL); reload the overview and wait about 7 s before clicking (730, 31). Direct /inspect?id= URLs return 404.
- 2026-12-01: Google indexed all Nov 30 focus pages and guides within a day, without requests (URL Inspection says "URL is on Google"), so check before requesting and spend the quota on older pages. New query type showed up: "web host monmouth county" (77), so hosting got its own page (c974ae4). Indexing > Pages report still frozen at Nov 26.
- 2026-11-30 (afternoon): Strategy shift to service and question pages (see ACTION-PLAN). 24-hour view showed 20 impressions; queries were county level ("web design monmouth county nj" 51), service level ("social media automation for small business" 11.0, "how to choose a web designer" 41, "ecommerce website design nj" 88) and almost no town level. 5 focus pages + 2 guides shipped (fe4d32d). Request indexing failed twice with "Something went wrong" after the morning run: tomorrow's run requests the focus pages first.
- 2026-11-30: First queries landed on the Monmouth County hub, not a town page ("web design / web development monmouth county nj", position about 51). County hubs matter early. Request indexing sometimes returns "Something went wrong" for a single URL while others still work; that is not the quota, just retry next day. A browser_batch step can run JS that throws when the page says "URL is on Google", which stops the batch before wasting a request.
- 2026-11-29: Performance data lags about 2 days (chart ends Nov 27). Holmdel was already indexed without a request. Full quota of 8 requests worked today. In URL Inspection, the "Request indexing" link sits at about (1274, 356) and the search box at (730, 31) in a 1485x812 window; `find` refs for the search box change between loads, so click by position.
- 2026-11-28: 1 impression in 24 hours (position 9, query hidden for privacy). Indexing report still processing. Daily indexing quota was only 2 today because 6 were used Nov 27.
