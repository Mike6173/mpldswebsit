import type { Metadata } from 'next'
import Link from 'next/link'
import { sql, ensureSchema } from '@/lib/db'

export const metadata: Metadata = {
  title: 'SEO Dashboard',
  robots: { index: false, follow: false },
}
export const dynamic = 'force-dynamic'

const RANGES = [7, 30, 90, 365] as const
const NUMBER_NAMES: Record<string, string> = {
  '7325338578': 'Main (732) 533-8578',
}

type Row = Record<string, string | number | null>

async function load(days: number) {
  if (!sql) return null
  await ensureSchema()
  const [totals, prev, daily, sources, pages, numbers, cities, recent, devices] = await Promise.all([
    sql`SELECT
          count(DISTINCT visitor) FILTER (WHERE type = 'pageview') AS visitors,
          count(*) FILTER (WHERE type = 'pageview') AS pageviews,
          count(*) FILTER (WHERE type = 'call_click') AS calls,
          count(*) FILTER (WHERE type = 'form_submit') AS forms,
          count(DISTINCT visitor) FILTER (WHERE type = 'pageview' AND source IN ('Google Search','Google Business Profile')) AS google
        FROM events WHERE ts >= now() - make_interval(days => ${days}::int)`,
    sql`SELECT
          count(DISTINCT visitor) FILTER (WHERE type = 'pageview') AS visitors,
          count(*) FILTER (WHERE type IN ('call_click','form_submit')) AS leads
        FROM events WHERE ts >= now() - make_interval(days => ${days * 2}::int) AND ts < now() - make_interval(days => ${days}::int)`,
    sql`SELECT to_char(d, 'YYYY-MM-DD') AS day,
          count(DISTINCT e.visitor) FILTER (WHERE e.type = 'pageview') AS visitors,
          count(e.id) FILTER (WHERE e.type IN ('call_click','form_submit')) AS leads
        FROM generate_series(date_trunc('day', now() - make_interval(days => ${days}::int)), date_trunc('day', now()), interval '1 day') d
        LEFT JOIN events e ON date_trunc('day', e.ts) = d
        GROUP BY d ORDER BY d`,
    sql`SELECT source,
          count(DISTINCT visitor) FILTER (WHERE type = 'pageview') AS visitors,
          count(*) FILTER (WHERE type = 'call_click') AS calls,
          count(*) FILTER (WHERE type = 'form_submit') AS forms
        FROM events WHERE ts >= now() - make_interval(days => ${days}::int) AND source <> 'Internal'
        GROUP BY source ORDER BY visitors DESC LIMIT 15`,
    sql`SELECT path,
          count(*) FILTER (WHERE type = 'pageview') AS views,
          count(DISTINCT visitor) FILTER (WHERE type = 'pageview') AS visitors,
          count(*) FILTER (WHERE type IN ('call_click','form_submit')) AS leads
        FROM events WHERE ts >= now() - make_interval(days => ${days}::int)
        GROUP BY path ORDER BY views DESC LIMIT 25`,
    sql`SELECT label, count(*) AS clicks FROM events
        WHERE ts >= now() - make_interval(days => ${days}::int) AND type = 'call_click' GROUP BY label ORDER BY clicks DESC`,
    sql`SELECT coalesce(city, 'Unknown') AS city, region,
          count(DISTINCT visitor) AS visitors
        FROM events WHERE ts >= now() - make_interval(days => ${days}::int) AND type = 'pageview' AND country = 'US'
        GROUP BY city, region ORDER BY visitors DESC LIMIT 12`,
    sql`SELECT ts, type, path, source, label, city, device FROM events
        WHERE type IN ('call_click','form_submit','email_click')
        ORDER BY ts DESC LIMIT 25`,
    sql`SELECT device, count(DISTINCT visitor) AS visitors FROM events
        WHERE ts >= now() - make_interval(days => ${days}::int) AND type = 'pageview' GROUP BY device ORDER BY visitors DESC`,
  ])
  const popup = await sql`SELECT
          count(*) FILTER (WHERE type = 'popup_view') AS opened,
          count(*) FILTER (WHERE type = 'popup_click') AS clicked
        FROM events WHERE ts >= now() - make_interval(days => ${days}::int)`
  const dailyHealth = await sql`SELECT day::text AS day, visitors, calls, forms, google, gbp, pages_checked, broken, psi_perf, psi_seo FROM daily_stats ORDER BY day DESC LIMIT 14`
  const checkins = await sql`SELECT ts, visitors, calls, forms, headline, shipped, next_steps FROM checkins ORDER BY ts DESC LIMIT 20`
  return {
    totals: totals[0] as Row, prev: prev[0] as Row, daily: daily as Row[], sources: sources as Row[],
    pages: pages as Row[], numbers: numbers as Row[], cities: cities as Row[], recent: recent as Row[],
    devices: devices as Row[], checkins: checkins as Row[], popup: popup as Row[], dailyStats: dailyHealth as Row[],
  }
}

const n = (v: unknown) => Number(v ?? 0)
const fmt = (v: unknown) => n(v).toLocaleString('en-US')

function delta(cur: number, prev: number) {
  if (prev === 0) return cur > 0 ? 'new' : ', '
  const pct = Math.round(((cur - prev) / prev) * 100)
  return `${pct > 0 ? '+' : ''}${pct}%`
}

function Stat({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <div className={`rounded-xl border p-5 ${accent ? 'border-[#5DBB47] bg-[#5DBB47]/5' : 'border-slate-200 bg-white'}`}>
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-bold text-[#0E2A47] tabular-nums">{value}</p>
      {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
    </div>
  )
}

function BarChart({ data, field, title }: { data: Row[]; field: string; title: string }) {
  const W = 900, H = 180, pad = 24
  const max = Math.max(1, ...data.map(d => n(d[field])))
  const bw = (W - pad) / Math.max(1, data.length)
  return (
    <figure className="rounded-xl border border-slate-200 bg-white p-5">
      <figcaption className="mb-3 flex items-baseline justify-between">
        <span className="text-sm font-semibold text-[#0E2A47]">{title}</span>
        <span className="text-xs text-slate-500">peak {fmt(max)}/day</span>
      </figcaption>
      <svg viewBox={`0 0 ${W} ${H + 20}`} className="w-full" role="img" aria-label={title}>
        <line x1={pad} x2={W} y1={H} y2={H} stroke="#e2e8f0" />
        <line x1={pad} x2={W} y1={H / 2} y2={H / 2} stroke="#f1f5f9" />
        <text x={0} y={10} fontSize="10" fill="#94a3b8">{max}</text>
        <text x={0} y={H} fontSize="10" fill="#94a3b8">0</text>
        {data.map((d, i) => {
          const v = n(d[field])
          const h = (v / max) * (H - 12)
          const x = pad + i * bw + 1
          return (
            <g key={String(d.day)}>
              <rect x={x} y={0} width={Math.max(1, bw - 2)} height={H} fill="transparent">
                <title>{`${d.day}: ${v}`}</title>
              </rect>
              {v > 0 && (
                <rect x={x} y={H - h} width={Math.max(1, bw - 2)} height={h} rx={Math.min(4, bw / 3)} fill="#1E5BA6" pointerEvents="none" />
              )}
            </g>
          )
        })}
        {data.length > 0 && (
          <>
            <text x={pad} y={H + 16} fontSize="10" fill="#94a3b8">{String(data[0].day)}</text>
            <text x={W} y={H + 16} fontSize="10" fill="#94a3b8" textAnchor="end">{String(data[data.length - 1].day)}</text>
          </>
        )}
      </svg>
    </figure>
  )
}

function Table({ title, cols, rows, empty }: { title: string; cols: [string, (r: Row) => React.ReactNode, boolean?][]; rows: Row[]; empty: string }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="mb-3 text-sm font-semibold text-[#0E2A47]">{title}</h2>
      {rows.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-400">{empty}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wider text-slate-500">
                {cols.map(([h, , num]) => <th key={h} className={`py-2 pr-3 font-semibold ${num ? 'text-right' : ''}`}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className="border-b border-slate-50 last:border-0">
                  {cols.map(([h, render, num]) => <td key={h} className={`py-2 pr-3 ${num ? 'text-right tabular-nums' : 'text-slate-700'}`}>{render(r)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

const CHECKLIST: [string, string][] = [
  ['Connect analytics database (Neon) in Vercel', 'https://vercel.com/dashboard'],
  ['Enable Vercel Web Analytics', 'https://vercel.com/dashboard'],
  ['Verify Google Search Console + submit sitemap', 'https://search.google.com/search-console'],
  ['Tag GBP website link with ?utm_source=gbp', 'https://business.google.com'],
  ['Create a Google Business Profile (free)', 'https://business.google.com'],
]

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const { days: d } = await searchParams
  const days = RANGES.includes(Number(d) as (typeof RANGES)[number]) ? Number(d) : 30

  let data: Awaited<ReturnType<typeof load>> = null
  let error = ''
  try {
    data = await load(days)
  } catch (e) {
    error = e instanceof Error ? e.message : 'Query failed'
  }

  const t = data?.totals ?? {}
  const leads = n(t.calls) + n(t.forms)
  const conv = n(t.visitors) ? ((leads / n(t.visitors)) * 100).toFixed(1) + '%' : ', '

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-slate-50 text-slate-800">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#1E5BA6]">MPL Digital Services</p>
            <h1 className="text-3xl font-bold text-[#0E2A47]" style={{ fontFamily: 'Montserrat, sans-serif' }}>SEO &amp; Leads Dashboard</h1>
            <p className="text-sm text-slate-500">First-party tracking · bots excluded · last {days} days</p>
          </div>
          <nav className="flex gap-1 rounded-lg border border-slate-200 bg-white p-1">
            {RANGES.map(r => (
              <Link key={r} href={`/dashboard?days=${r}`}
                className={`rounded-md px-3 py-1.5 text-sm font-semibold ${r === days ? 'bg-[#0E2A47] text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
                {r === 365 ? '1y' : `${r}d`}
              </Link>
            ))}
          </nav>
        </header>

        {!sql && (
          <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-900">
            <strong>No database connected yet.</strong> Tracking code is live but has nowhere to write. In Vercel → Storage, create a
            Neon Postgres database and connect it to the MPLDS website project (adds <code>DATABASE_URL</code>), then redeploy.
          </div>
        )}
        {error && <div className="mb-6 rounded-xl border border-red-300 bg-red-50 p-5 text-sm text-red-800">Database error: {error}</div>}

        <section className="grid grid-cols-2 gap-4 lg:grid-cols-6">
          <Stat label="Visitors" value={fmt(t.visitors)} sub={`${delta(n(t.visitors), n(data?.prev.visitors))} vs prior ${days}d`} />
          <Stat label="Pageviews" value={fmt(t.pageviews)} />
          <Stat label="From Google" value={fmt(t.google)} sub="Search + Business Profile" />
          <Stat label="Call clicks" value={fmt(t.calls)} accent />
          <Stat label="Form leads" value={fmt(t.forms)} accent />
          <Stat label="Lead rate" value={conv} sub={`${delta(leads, n(data?.prev.leads))} leads vs prior`} />
        </section>

        <div className="mt-4">
          <Table title="SEO progress, every 3 days" rows={data?.checkins ?? []} empty="First check-in runs within 3 days"
            cols={[
              ['Date', r => new Date(String(r.ts)).toLocaleDateString('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric' })],
              ['Visitors', r => fmt(r.visitors), true], ['Calls', r => fmt(r.calls), true], ['Forms', r => fmt(r.forms), true],
              ['Headline', r => <span className="font-semibold text-[#0E2A47]">{r.headline}</span>],
              ['Shipped', r => <span className="whitespace-pre-line">{r.shipped}</span>],
              ['Next', r => <span className="whitespace-pre-line">{r.next_steps}</span>],
            ]} />
        </div>

        <div className="mt-4 hidden">
          <Table title="Daily health (automatic check every morning)" rows={data?.dailyStats ?? []} empty="First daily check runs tomorrow morning"
            cols={[
              ['Day', r => r.day],
              ['Visitors', r => fmt(r.visitors), true],
              ['From Google', r => fmt(n(r.google) + n(r.gbp)), true],
              ['Calls', r => fmt(r.calls), true],
              ['Forms', r => fmt(r.forms), true],
              ['Pages OK', r => r.broken ? <span className="text-red-600 font-semibold" title={String(r.broken)}>{n(r.pages_checked) - String(r.broken).split(', ').length} / {fmt(r.pages_checked)}</span> : <span className="text-green-700">{fmt(r.pages_checked)} / {fmt(r.pages_checked)}</span>, true],
              ['Speed (mobile)', r => r.psi_perf ?? 'n/a', true],
              ['Google SEO score', r => r.psi_seo ?? 'n/a', true],
            ]} />
        </div>

        <div className="mt-4">
          <Table title="Phone pop-up (the orange Get a quote button on phones)" rows={data?.popup ?? []} empty="Shows up after visitors tap the button"
            cols={[
              ['Opened', r => fmt(r.opened), true],
              ['Tapped Get a free quote', r => fmt(r.clicked), true],
            ]} />
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <BarChart data={data?.daily ?? []} field="visitors" title="Daily visitors" />
          <BarChart data={data?.daily ?? []} field="leads" title="Daily leads (calls + forms)" />
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <Table title="Traffic sources" rows={data?.sources ?? []} empty="No visits yet"
            cols={[['Source', r => r.source], ['Visitors', r => fmt(r.visitors), true], ['Calls', r => fmt(r.calls), true], ['Forms', r => fmt(r.forms), true]]} />
          <Table title="Calls by phone number" rows={data?.numbers ?? []} empty="No call clicks yet"
            cols={[['Number', r => NUMBER_NAMES[String(r.label)] ?? r.label], ['Clicks', r => fmt(r.clicks), true]]} />
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Table title="Pages" rows={data?.pages ?? []} empty="No pageviews yet"
              cols={[['Page', r => <a href={String(r.path)} target="_blank" className="text-[#1E5BA6] hover:underline">{r.path}</a>],
                ['Views', r => fmt(r.views), true], ['Visitors', r => fmt(r.visitors), true], ['Leads', r => fmt(r.leads), true]]} />
          </div>
          <div className="space-y-4">
            <Table title="Top cities (US)" rows={data?.cities ?? []} empty="No location data yet"
              cols={[['City', r => `${r.city}${r.region ? ', ' + r.region : ''}`], ['Visitors', r => fmt(r.visitors), true]]} />
            <Table title="Devices" rows={data?.devices ?? []} empty=", "
              cols={[['Device', r => r.device], ['Visitors', r => fmt(r.visitors), true]]} />
          </div>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Table title="Recent conversions" rows={data?.recent ?? []} empty="No calls or form leads yet"
              cols={[
                ['When', r => new Date(String(r.ts)).toLocaleString('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })],
                ['Type', r => r.type === 'call_click' ? `📞 ${NUMBER_NAMES[String(r.label)] ?? 'Call'}` : r.type === 'form_submit' ? `📝 Form · ${r.label}` : '✉️ Email'],
                ['Page', r => r.path], ['Source', r => r.source], ['City', r => r.city ?? ', '],
              ]} />
          </div>
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-3 text-sm font-semibold text-[#0E2A47]">Setup checklist</h2>
            <ul className="space-y-2 text-sm">
              {CHECKLIST.map(([label, href], i) => (
                <li key={label} className="flex gap-2">
                  <span className={i === 0 && sql ? 'text-[#5DBB47]' : 'text-slate-300'}>{i === 0 && sql ? '✔' : '○'}</span>
                  <a href={href} target="_blank" rel="noopener" className="text-slate-700 hover:text-[#1E5BA6] hover:underline">{label}</a>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-slate-400">
              Call clicks = taps on a phone link (intent, not a connected call). Pair with call tracking for answered-call counts.
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
