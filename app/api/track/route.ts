import { NextRequest } from 'next/server'
import { sql, ensureSchema } from '@/lib/db'

const ALLOWED_TYPES = new Set(['pageview', 'call_click', 'form_submit', 'email_click', 'popup_view', 'popup_close', 'popup_click'])
const BOT_UA = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|monitor|curl|wget|python|axios/i

function clip(v: unknown, max = 300): string | null {
  return typeof v === 'string' && v.length > 0 ? v.slice(0, max) : null
}

// Buckets a visit into a human-readable traffic source for the dashboard.
function classifySource(referrerHost: string | null, utmSource: string | null, utmMedium: string | null): string {
  const medium = utmMedium?.toLowerCase() ?? ''
  const src = utmSource?.toLowerCase() ?? ''
  if (src === 'gbp' || (src === 'google' && medium === 'organic' )) return 'Google Business Profile'
  if (/cpc|ppc|paid|lsa/.test(medium)) return 'Paid'
  if (src) return `Campaign: ${src}`
  const h = referrerHost?.toLowerCase() ?? ''
  if (!h) return 'Direct'
  if (h.includes('mpldigitalservices.com')) return 'Internal'
  if (h.includes('chatgpt.com') || h.includes('openai.com')) return 'ChatGPT'
  if (h.includes('perplexity')) return 'Perplexity'
  if (h.includes('gemini.google')) return 'Gemini'
  if (h.includes('copilot') || h.includes('claude.ai')) return 'Other AI'
  if (/(^|\.)google\./.test(h)) return 'Google Search'
  if (h.includes('bing.') || h.includes('duckduckgo') || h.includes('yahoo.')) return 'Bing / Other Search'
  if (/facebook|instagram|fb\.|t\.co|twitter|x\.com|linkedin|nextdoor|tiktok|reddit/.test(h)) return 'Social'
  if (/yelp|angi|homeadvisor|bbb\.org|thumbtack|houzz/.test(h)) return 'Directories'
  return 'Referral'
}

async function visitorId(req: NextRequest): Promise<string> {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? ''
  const ua = req.headers.get('user-agent') ?? ''
  const day = new Date().toISOString().slice(0, 10)
  // Daily-rotating hash: counts unique visitors without storing IPs.
  const data = new TextEncoder().encode(`${ip}|${ua}|${day}|${process.env.TRACK_SALT ?? 'mplds'}`)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(digest).slice(0, 8), b => b.toString(16).padStart(2, '0')).join('')
}

export async function POST(req: NextRequest) {
  if (!sql) return new Response(null, { status: 204 })

  const ua = req.headers.get('user-agent') ?? ''
  if (!ua || BOT_UA.test(ua)) return new Response(null, { status: 204 })

  let body: Record<string, unknown>
  try {
    body = JSON.parse(await req.text())
  } catch {
    return new Response(null, { status: 400 })
  }

  const type = clip(body.type, 30)
  if (!type || !ALLOWED_TYPES.has(type)) return new Response(null, { status: 400 })

  const path = clip(body.path, 300)
  if (path?.startsWith('/dashboard')) return new Response(null, { status: 204 })

  let referrerHost: string | null = null
  try {
    const ref = clip(body.referrer, 500)
    if (ref) referrerHost = new URL(ref).hostname.replace(/^www\./, '')
  } catch {}

  const utmSource = clip(body.utm_source, 100)
  const utmMedium = clip(body.utm_medium, 100)
  const utmCampaign = clip(body.utm_campaign, 100)
  const source = classifySource(referrerHost, utmSource, utmMedium)
  const device = /mobi|android|iphone/i.test(ua) ? 'Mobile' : /ipad|tablet/i.test(ua) ? 'Tablet' : 'Desktop'

  const decode = (v: string | null) => (v ? decodeURIComponent(v) : null)
  const country = req.headers.get('x-vercel-ip-country')
  // A call tap or form from outside the US is almost always a bot
  const leadType = (type === 'call_click' || type === 'form_submit') && country && country !== 'US' ? 'spam_lead' : type
  const region = req.headers.get('x-vercel-ip-country-region')
  const city = decode(req.headers.get('x-vercel-ip-city'))

  try {
    await ensureSchema()
    await sql`
      INSERT INTO events (type, path, referrer_host, source, utm_source, utm_medium, utm_campaign, label, variant, visitor, device, country, region, city)
      VALUES (${leadType}, ${path}, ${referrerHost}, ${source}, ${utmSource}, ${utmMedium}, ${utmCampaign},
              ${clip(body.label, 120)}, ${clip(body.variant, 20)}, ${await visitorId(req)}, ${device}, ${country}, ${region}, ${city})`
  } catch (err) {
    console.error('track insert failed', err)
  }
  return new Response(null, { status: 204 })
}
