# Client portal and admin console

This repo is both the public website and the private MPLDS SEO app.

| URL | What | Who |
|---|---|---|
| everything in `app/(site)` | the marketing site | public |
| `/dashboard` | old visitor and call-click dashboard (Neon) | HTTP Basic Auth, `DASHBOARD_PASSWORD` |
| `/login` | sign-in | public, not indexed |
| `/portal/*` | client portal: Overview, Leads, Reviews, Work, Requests | role `client` |
| `/admin/*` | admin console (Cmd/Ctrl+K, `g` then a letter) | role `admin` + 6-digit code emailed after the password (`lib/app/admin-code.ts`) |

## Two databases

- **Neon** (`DATABASE_URL`, `POSTGRES_*`): the website's visitor tracking, used by `/dashboard` and `/api/track`.
- **Supabase** (`mplds-portal-db`, free plan): the portal and admin. It is connected in Vercel with the prefix `SB`, so its variables are `NEXT_PUBLIC_SB_SUPABASE_URL`, `NEXT_PUBLIC_SB_SUPABASE_ANON_KEY`, `SB_SUPABASE_SERVICE_ROLE_KEY`, `SB_POSTGRES_URL_NON_POOLING` and so on. The prefix keeps them from overwriting Neon's `POSTGRES_*` names.

Free Supabase projects pause after a week without use. Opening the portal counts as use; once real clients log in it stays awake.

## Local setup

```bash
npm install
vercel env pull .env.vercel.local   # then copy the SB_ and NEXT_PUBLIC_SB_ lines into .env.local
npm run dev
```

Do not let `vercel env pull` overwrite `.env.local` if it holds values that only live on this machine.

Without the `NEXT_PUBLIC_SB_*` values the portal runs in **demo mode**: fake seed data in memory and a "Demo accounts" list on `/login`. Demo mode is never on in production unless `DEMO_MODE=1` is set.

## Database changes

Migrations live in `supabase/migrations`, applied in filename order. They are already applied to `mplds-portal-db`, with the sample data. To apply a new one:

```bash
psql "$SB_POSTGRES_URL_NON_POOLING" -v ON_ERROR_STOP=1 -1 -f supabase/migrations/<new file>.sql
```

and add its version to `supabase_migrations.schema_migrations`.

- `npm run db:seed-sql` rebuilds `supabase/seed.sql` (fake data, 555 numbers, example.com).
- `npm run db:demo-users` creates sign-ins for the 3 fake clients (password saved as `DEMO_USER_PASSWORD` in `.env.local`).

Make Mike an admin: create the user in Supabase Auth, then `update profiles set role = 'admin' where email = '...';`. After his password, every admin sign-in emails him a 6-digit code (10 minutes, 5 tries, one per login session).

Clients: Mike creates a profile per website in Admin, Clients, New client profile, then adds client emails under Client logins. New emails get a welcome email to set a password. One email can be on several profiles and the portal shows a switcher.

Supabase Auth settings to set before clients sign in: Site URL `https://mpldigitalservices.com`, redirect URL `https://mpldigitalservices.com/auth/callback` (plus `http://localhost:3000/auth/callback` for local), TOTP MFA on.

## Checks

```bash
npm run check   # typecheck, lint (portal/admin code only), RLS + seed tests, build
```

`npm test` runs the real migrations in PGlite (Postgres in WebAssembly), so it needs no Docker and no network. It proves a client can't read another client's rows, internal notes, revenue, billing or stored secrets.

## What's live vs mocked

| Area | Status |
|---|---|
| Design tokens | Shared with the site (`app/globals.css`), see `design/tokens.md` |
| Auth, roles | Live on Supabase. Email and password for everyone; admins also enter a 6-digit code emailed to them |
| Email | Live on Resend (free plan, Vercel Marketplace resource `mplds-email`). Sends as portal@mpldigitalservices.com, replies go to Mike's Gmail. Sign-in links are made with `generateLink` and sent by `lib/app/email`, not Supabase's mailer. Without `RESEND_API_KEY` emails print to the server log. Logo image: `public/email/logo.png` (rebuild with `scripts/make-email-logo.mts`) |
| Schema, RLS, sample data | Live on `mplds-portal-db`, tested locally and against the live API |
| Requests | Live. Portal `/portal/requests`, admin `/admin/tickets`. Data in `lib/app/data/tickets.ts`, actions in `app/actions/tickets.ts`. Emails: client confirmation, Mike alert on new request and client reply, client email on Mike's reply and on done. Internal notes never email. Sample `example.com` addresses never get real mail |
| Portal | Overview (last month's numbers, recent work, Google search), Leads, Website forms (inbox and spam folder, `/portal/forms`), Reviews, Work (by month, plus published reports at `/portal/reports/[id]`), Requests |
| Shell | Foyer-style, shared by admin and portal (`components/app/shell.tsx`): light flat sidebar on desktop with one main action (New client / New request), bottom tab bar on phones with that action raised in the middle |
| Admin screens | Menu: Dashboard, All clients (logins, approvals), Websites (client profiles), Requests, Settings, Search. Home: stats, needs-attention list, client health, to-do list across clients. Each client has one screen (`/admin/clients/[slug]`) with tabs: Overview (what needs attention, Google numbers, to-dos, work log), Leads (filters, edits, CSV), Search (Search Console explorer, almost-on-page-one, tracked keywords, page check, competitors, AI answer checks), Local (reviews, Google Business numbers, directory listings), Reports (draft, edit, publish emails the client), Billing (billing model, ledger, paid), Settings (lead form address, logins, profile). Tabs live in `components/app/admin/client/*`. Small writes go through `app/actions/admin.ts` and `lib/app/data/store.ts` |
| Website lead forms | Live. `POST /api/leads/{lead_key}` (form post or JSON, CORS open). Each site row has its own key, shown on the client page. Honeypot field `website`; optional `redirect`. Source worked out from utm_source, gclid or first_referrer. Mike gets an email per lead |
| Google Search Console | Built. Admin, Settings connects Mike's Google account (read-only, refresh token encrypted in integration_secrets), lists every property, imports them as client profiles or links them. `lib/app/jobs/gsc-sync.ts` runs daily at 11:00 UTC (`/api/cron/gsc`) and on Sync now. Needs GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET |
| Other integrations (CallRail, GBP, ...) | Not started |

## Code layout

```
app/(site)/            marketing pages, layout = components/site-chrome.tsx
app/login, portal, admin, auth, actions
components/app/        portal and admin components (ui, portal, admin, auth)
lib/app/               env, auth, data access, seed generator, Supabase clients
supabase/migrations/   schema, RLS, hardening
tests/                 RLS and seed tests (PGlite)
scripts/               seed SQL writer, fake client logins
proxy.ts               /dashboard password + portal/admin role checks
```
