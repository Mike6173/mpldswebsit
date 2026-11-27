# MPLDS SEO Audit (Nov 26, 2026)

Five specialist checks, same list as Aqua-Pro and VS Home. No Search Console data yet, so this is a starting audit. Search Console decides everything after the first export.

## Technical SEO

- Done: sitemap.xml lists every page, including 7 town pages and 4 guides. robots.txt allows everything except /api/ and /dashboard.
- Done: canonical URL on every page, titles under 60 characters with one "| MPLDS", descriptions under 160 characters.
- Done: 308 redirects for every old URL (/work, old portfolio sub-pages, /services/data-solutions) plus common typed URLs (/contact-us, /quote, /marlboro, /areas).
- Done: security headers, AVIF/WebP images, static pages for everything except /api/track and /dashboard.
- Done: IndexNow key at /008538d558064cf97a66636088099b99.txt so Bing and ChatGPT search can be pinged on new pages.
- Check later: www vs apex redirect on Vercel; Lighthouse mobile scores after launch.

## Local SEO

- Done: LocalBusiness + ProfessionalService schema with Marlboro, NJ 07746, phone, email, areaServed for every town page.
- Done: town pages for Marlboro (incl. Morganville), Manalapan (incl. Englishtown), Freehold, Holmdel, Colts Neck, Matawan (incl. Aberdeen), Old Bridge. Each has its own local copy.
- Missing (biggest lever): Google Business Profile. Category "Website designer", service area = the 7 towns, website link with ?utm_source=gbp. Mike has to create and verify it.
- Missing: any reviews. Ask the existing clients (Aqua-Pro, Roma Syrups, One Source, etc.) for a Google review once the profile exists.

## Keywords

Targets, by intent:
- Core: web design Marlboro NJ, website designer Marlboro NJ, web developer Marlboro NJ
- Towns: web design Manalapan / Freehold / Holmdel / Colts Neck / Matawan / Old Bridge NJ
- Services: social media management Marlboro NJ, small business website Monmouth County, AI consultant Monmouth County, Shopify developer NJ
- Questions (guides): WordPress vs Shopify vs Squarespace vs Wix, how to set up Google Business Profile, social media automation for small business, how small businesses can use AI

## Content and AI search

- Done: llms.txt (built from the same data as the site), direct-answer first paragraph on every guide, FAQ schema on home, services, towns and guides, Article schema with Mike as author.
- Done: no made-up stats or testimonials (the old testimonials were removed earlier).
- Next: 1 to 2 guides a week, picked from Search Console queries once data exists.
- Missing: a real photo of Mike for About and guide bylines (E-E-A-T).

## Conversion and analytics

- Done: phone number in the top bar, header, every hero, closing section and footer; quote form on /contact; floating "Get a quote" pop-up on phones.
- Done: first-party tracking (/api/track) for pageviews, call taps, form submits, email taps and pop-up use, with source attribution (Google, ChatGPT, Business Profile...). Dashboard at /dashboard behind a password. Vercel Web Analytics added.
- Not live until set up: Neon database (DATABASE_URL), DASHBOARD_PASSWORD, Web Analytics toggle in Vercel. Until then tracking safely does nothing.
- Tip: Mike should open the site once with ?team=1 on his phone and laptop so his own visits are not counted.
