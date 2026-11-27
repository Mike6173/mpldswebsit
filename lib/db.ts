import { neon } from '@neondatabase/serverless'

// First-party analytics store (Neon Postgres via Vercel Marketplace).
// Every helper degrades to a no-op when DATABASE_URL is missing so the site never breaks.

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL

export const sql = url ? neon(url) : null

let schemaReady: Promise<void> | null = null

export function ensureSchema() {
  if (!sql) return Promise.resolve()
  if (!schemaReady) {
    schemaReady = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS events (
          id BIGSERIAL PRIMARY KEY,
          ts TIMESTAMPTZ NOT NULL DEFAULT now(),
          type TEXT NOT NULL,
          path TEXT,
          referrer_host TEXT,
          source TEXT,
          utm_source TEXT,
          utm_medium TEXT,
          utm_campaign TEXT,
          label TEXT,
          visitor TEXT,
          device TEXT,
          country TEXT,
          region TEXT,
          city TEXT
        )`
      await sql`CREATE INDEX IF NOT EXISTS events_ts_idx ON events (ts)`
      await sql`CREATE INDEX IF NOT EXISTS events_type_ts_idx ON events (type, ts)`
      await sql`ALTER TABLE events ADD COLUMN IF NOT EXISTS variant TEXT`
      // One row per day from the free daily robot (/api/cron/daily)
      await sql`
        CREATE TABLE IF NOT EXISTS daily_stats (
          day DATE PRIMARY KEY,
          ran_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          visitors INT, calls INT, forms INT, google INT, gbp INT,
          pages_checked INT, broken TEXT,
          psi_perf INT, psi_seo INT, psi_a11y INT
        )`
      // One row per 3-day SEO check-in (written by the scheduled agent)
      await sql`
        CREATE TABLE IF NOT EXISTS checkins (
          id BIGSERIAL PRIMARY KEY,
          ts TIMESTAMPTZ NOT NULL DEFAULT now(),
          visitors INT,
          calls INT,
          forms INT,
          headline TEXT,
          shipped TEXT,
          next_steps TEXT
        )`
    })().catch(err => {
      schemaReady = null
      throw err
    })
  }
  return schemaReady
}
