@AGENTS.md

# Writing
- No em dashes, en dashes or double hyphens as punctuation anywhere (copy, comments, commits).
- Plain, everyday English. Client-facing copy is first person from Mike, no SEO jargon.

# Client portal and admin (see docs/portal.md)
- Portal and admin code lives in `app/login`, `app/portal`, `app/admin`, `app/auth`, `app/actions`, `components/app`, `lib/app`. Keep it there; don't import it from the marketing site.
- Marketing pages live in `app/(site)` and get their header/footer/tracking from `components/site-chrome.tsx`. The root layout only has `<html>`, fonts and metadata.
- Tokens: use the classes from `app/globals.css` (`bg-paper`, `text-ink-2`, `border-line`, `text-good`...). No hex values in new components. Reuse `components/logo.tsx`.
- Avoid: numbered step badges, uppercase kicker labels, icons in rounded squares, checkmark bullet lists, 3-column card grids for everything, "Learn more" arrow links, decorative icon sets, pill chips.
- Portal: spacious and mobile first (bottom tab bar under md). Admin: `.work-mode` (14px, 13px tables, `.tnum`).

# Data and security
- Screens never query tables directly. Go through `lib/app/data`, which takes the `Viewer` and works in Supabase and demo mode.
- Supabase env names carry the `SB` prefix (`NEXT_PUBLIC_SB_SUPABASE_URL`...). Never add unprefixed `POSTGRES_*` vars: those belong to Neon.
- Every table has RLS. Helpers are `private.is_admin()` and `private.has_client_access(client_id)`.
- Client-hidden data goes in admin-only tables (`clients_private`, `work_log_private`) or rows flagged `internal`, never in a column of a client-readable table.
- New table: enable + force RLS, add `admin_all`, client policies only if the portal needs them, revoke from `anon`, and add a case to `tests/rls.test.ts`.
- Three locks on every signed-in page: `proxy.ts`, then `requireAdmin()` / `requireClient()`, then RLS.
- `lib/app/supabase/admin.ts` (service role) only for jobs, webhooks and secrets.
- New migration = new timestamped file. Never edit an applied one.

# Integrations (Phase 5+)
- One file per provider in `lib/app/providers/<name>.ts`, behind an interface, with a mock when the key is missing.

# Process
- The portal is built in phases. Stop after each phase for Mike's review.
- `npm run check` must pass. Ask Mike before paid services, deleting data, or changing a live client website.
