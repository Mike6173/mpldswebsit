/**
 * Deterministic fake data for 3 sample clients in Monmouth County, NJ.
 * Used two ways:
 *   1. Demo mode (no Supabase keys): the app reads this in memory.
 *   2. `pnpm db:seed-sql` writes it to supabase/seed.sql for a real database.
 * Everything here is fake: 555-01xx phone numbers and example.com domains.
 */
import type {
  Client,
  FormSpam,
  ClientPrivate,
  GbpMetric,
  GscDaily,
  InvoiceRevenue,
  Lead,
  LeadSource,
  Review,
  Site,
  Task,
  Ticket,
  TicketMessage,
  WorkCategory,
  WorkLog,
  WorkLogPrivate,
} from "@/lib/app/data/types";

export const DEMO_ADMIN_ID = "00000000-0000-4000-8000-00000000ad01";

export interface DemoClientUser {
  user_id: string;
  client_id: string;
  first_name: string;
  full_name: string;
  email: string;
}

export interface DemoDomainRequest {
  id: string;
  user_id: string;
  domain: string;
  first_name: string | null;
  full_name: string | null;
  email: string | null;
  status: "pending" | "approved" | "declined";
  client_id: string | null;
  created_at: string;
  decided_at: string | null;
}

/** A login with no website yet (signed up, waiting on Mike) */
export interface DemoSignup {
  user_id: string;
  email: string;
  created_at: string;
}

export interface SeedData {
  anchor: string;
  clients: Client[];
  clientsPrivate: ClientPrivate[];
  clientUsers: DemoClientUser[];
  domainRequests: DemoDomainRequest[];
  signups: DemoSignup[];
  sites: Site[];
  gsc: GscDaily[];
  leads: Lead[];
  formSpam: FormSpam[];
  gbp: GbpMetric[];
  reviews: Review[];
  tickets: Ticket[];
  ticketMessages: TicketMessage[];
  workLog: WorkLog[];
  workLogPrivate: WorkLogPrivate[];
  tasks: Task[];
  revenue: InvoiceRevenue[];
}

// Small seeded PRNG so every run produces the same data
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface ClientSpec {
  id: string;
  name: string;
  slug: string;
  industry: string;
  domain: string;
  area: string[];
  contact: { first: string; last: string; userId: string };
  billing: Omit<ClientPrivate, "client_id">;
  leadsPerMonth: number; // at the start of the window
  growth: number; // monthly growth factor
  seasonal: number[]; // 12 multipliers, Jan..Dec
  jobValue: [number, number];
  pages: { path: string; queries: { q: string; imp: number; pos: number }[] }[];
  workItems: { title: string; text: string; cat: WorkCategory }[];
  callTopics: string[];
}

const SPECS: ClientSpec[] = [
  {
    id: "c0000000-0000-4000-8000-000000000001",
    name: "Bayshore Dry-Out Restoration",
    slug: "bayshore-restoration",
    industry: "Water damage restoration",
    domain: "bayshore-restoration.example.com",
    area: ["Marlboro", "Freehold", "Manalapan", "Old Bridge", "Matawan"],
    contact: { first: "Dana", last: "Whitfield", userId: "00000000-0000-4000-8000-0000000c0001" },
    billing: {
      billing_model: "both",
      retainer_amount: 1200,
      commission_rate: 0.05,
      notes_internal: "Owner prefers texts before 9am. Insurance jobs pay slow, so commission lands 60 days later.",
    },
    leadsPerMonth: 24,
    growth: 1.07,
    seasonal: [1.3, 1.25, 1.1, 1.0, 0.95, 0.9, 0.95, 1.0, 1.05, 1.0, 1.1, 1.3],
    jobValue: [2400, 9800],
    pages: [
      {
        path: "/",
        queries: [
          { q: "water damage restoration marlboro nj", imp: 60, pos: 4.2 },
          { q: "bayshore dry out", imp: 25, pos: 1.1 },
        ],
      },
      {
        path: "/water-damage-restoration",
        queries: [
          { q: "water damage restoration near me", imp: 180, pos: 9.5 },
          { q: "water damage cleanup freehold nj", imp: 40, pos: 6.1 },
        ],
      },
      {
        path: "/flooded-basement",
        queries: [
          { q: "flooded basement cleanup", imp: 120, pos: 12.4 },
          { q: "basement water removal nj", imp: 55, pos: 8.8 },
        ],
      },
      { path: "/mold-remediation", queries: [{ q: "mold remediation monmouth county", imp: 70, pos: 14.2 }] },
      { path: "/burst-pipe", queries: [{ q: "burst pipe water damage what to do", imp: 90, pos: 7.3 }] },
      { path: "/locations/manalapan", queries: [{ q: "water damage manalapan nj", imp: 30, pos: 3.4 }] },
    ],
    workItems: [
      {
        title: "New page for flooded basements",
        text: "I wrote a new page for people searching about flooded basements, with your photos and the steps you take on a job.",
        cat: "content",
      },
      {
        title: "Faster mobile pages",
        text: "I made your site load faster on phones. Most people find you on their phone during an emergency, so this matters.",
        cat: "technical",
      },
      {
        title: "Google Business Profile photos",
        text: "I added 12 new job photos to your Google listing and updated your hours for the holidays.",
        cat: "gbp",
      },
      {
        title: "Replied to new reviews",
        text: "I replied to every new Google review this month, thanking each customer by name.",
        cat: "reviews",
      },
      {
        title: "Fixed your Yelp and Bing listings",
        text: "Your phone number was wrong on Yelp and Bing. I fixed both so they match your website.",
        cat: "citations",
      },
      {
        title: "Mold remediation page update",
        text: "I rewrote the mold page so it answers the questions people ask most, like cost and how long it takes.",
        cat: "content",
      },
      {
        title: "Listed with the Freehold Chamber",
        text: "I got you listed on the Freehold area chamber of commerce site, which links back to you.",
        cat: "links",
      },
    ],
    callTopics: [
      "a leak under the kitchen sink that soaked the floor",
      "a flooded basement after heavy rain",
      "a burst pipe in the upstairs bathroom",
      "water stains on the ceiling and a musty smell",
      "a water heater that failed overnight",
    ],
  },
  {
    id: "c0000000-0000-4000-8000-000000000002",
    name: "Two Rivers Window Cleaning",
    slug: "two-rivers-windows",
    industry: "Window cleaning",
    domain: "tworivers-windows.example.com",
    area: ["Red Bank", "Rumson", "Middletown", "Fair Haven", "Little Silver"],
    contact: { first: "Tom", last: "Okafor", userId: "00000000-0000-4000-8000-0000000c0002" },
    billing: {
      billing_model: "retainer",
      retainer_amount: 650,
      commission_rate: 0,
      notes_internal: "Busy season April to October. Wants more commercial storefront work.",
    },
    leadsPerMonth: 20,
    growth: 1.03,
    seasonal: [0.5, 0.55, 0.9, 1.3, 1.4, 1.35, 1.25, 1.15, 1.1, 1.0, 0.85, 0.6],
    jobValue: [220, 950],
    pages: [
      {
        path: "/",
        queries: [
          { q: "window cleaning red bank nj", imp: 70, pos: 3.1 },
          { q: "two rivers window cleaning", imp: 20, pos: 1.0 },
        ],
      },
      {
        path: "/residential",
        queries: [
          { q: "house window cleaning near me", imp: 150, pos: 10.8 },
          { q: "window washing rumson", imp: 30, pos: 4.9 },
        ],
      },
      { path: "/commercial", queries: [{ q: "storefront window cleaning monmouth county", imp: 45, pos: 11.6 }] },
      { path: "/gutter-cleaning", queries: [{ q: "gutter cleaning middletown nj", imp: 80, pos: 9.1 }] },
      { path: "/blog/how-often-clean-windows", queries: [{ q: "how often should you clean windows", imp: 260, pos: 15.3 }] },
    ],
    workItems: [
      {
        title: "Storefront cleaning page",
        text: "I built a new page for storefront and office window cleaning, since you want more commercial work.",
        cat: "content",
      },
      {
        title: "Gutter cleaning added to Google",
        text: "I added gutter cleaning as a service on your Google listing so you show up for it.",
        cat: "gbp",
      },
      {
        title: "Fixed broken contact form",
        text: "Your contact form stopped sending emails after a plugin update. I fixed it and tested it.",
        cat: "technical",
      },
      {
        title: "Review request texts",
        text: "I set up a simple text that goes to customers after a job, asking for a Google review.",
        cat: "reviews",
      },
      {
        title: "Nextdoor and Angi listings",
        text: "I claimed your Nextdoor and Angi listings and made the details match your website.",
        cat: "citations",
      },
      {
        title: "Spring cleaning guide",
        text: "I wrote a short guide on spring window cleaning that we can share on Facebook and Google.",
        cat: "content",
      },
    ],
    callTopics: [
      "a quote for a two-story colonial, inside and out",
      "storefront windows cleaned every two weeks",
      "gutters and windows before a party",
      "screens and tracks cleaned after construction",
    ],
  },
  {
    id: "c0000000-0000-4000-8000-000000000003",
    name: "Navesink Painting Co.",
    slug: "navesink-painting",
    industry: "Painting contractor",
    domain: "navesink-painting.example.com",
    area: ["Holmdel", "Colts Neck", "Marlboro", "Hazlet", "Middletown"],
    contact: { first: "Rosa", last: "Delgado", userId: "00000000-0000-4000-8000-0000000c0003" },
    billing: {
      billing_model: "both",
      retainer_amount: 500,
      commission_rate: 0.04,
      notes_internal: "Started in June. Site was on Wix, moved to Next.js in July.",
    },
    leadsPerMonth: 9,
    growth: 1.11,
    seasonal: [0.6, 0.65, 0.9, 1.15, 1.3, 1.3, 1.25, 1.2, 1.15, 1.0, 0.8, 0.6],
    jobValue: [1800, 7200],
    pages: [
      {
        path: "/",
        queries: [
          { q: "painters holmdel nj", imp: 50, pos: 5.6 },
          { q: "navesink painting", imp: 12, pos: 1.0 },
        ],
      },
      {
        path: "/interior-painting",
        queries: [
          { q: "interior painting contractor near me", imp: 140, pos: 13.9 },
          { q: "interior painters colts neck", imp: 25, pos: 6.4 },
        ],
      },
      { path: "/exterior-painting", queries: [{ q: "exterior house painting monmouth county", imp: 75, pos: 10.2 }] },
      {
        path: "/cabinet-painting",
        queries: [
          { q: "kitchen cabinet painting nj", imp: 95, pos: 8.7 },
          { q: "cabinet painting cost", imp: 210, pos: 18.5 },
        ],
      },
    ],
    workItems: [
      {
        title: "Moved your site off Wix",
        text: "I rebuilt your website so it loads in about a second and is easier for Google to read. Same look, much faster.",
        cat: "technical",
      },
      {
        title: "Cabinet painting page",
        text: "I added a page about kitchen cabinet painting with before and after photos from the Holmdel job.",
        cat: "content",
      },
      {
        title: "Google listing cleanup",
        text: "I fixed your business category on Google and added interior, exterior and cabinet painting as services.",
        cat: "gbp",
      },
      {
        title: "Houzz profile",
        text: "I set up your Houzz profile with project photos, since homeowners use it to pick painters.",
        cat: "citations",
      },
      {
        title: "Asked past customers for reviews",
        text: "I sent a review request to 15 past customers. 6 have left reviews so far.",
        cat: "reviews",
      },
    ],
    callTopics: [
      "painting three bedrooms and a hallway",
      "exterior painting on a cedar-sided house",
      "repainting kitchen cabinets white",
      "touch-ups before listing a house for sale",
    ],
  },
];

const FIRST = [
  "Mark",
  "Jen",
  "Chris",
  "Priya",
  "Luis",
  "Kelly",
  "Sam",
  "Nicole",
  "Brian",
  "Aisha",
  "Greg",
  "Megan",
  "Paul",
  "Tina",
  "Victor",
  "Laura",
  "Dev",
  "Erin",
  "Joe",
  "Hannah",
];
const LAST = [
  "Russo",
  "Kim",
  "Patel",
  "Murphy",
  "Santos",
  "Klein",
  "Nguyen",
  "O'Brien",
  "Shah",
  "Costa",
  "Fischer",
  "Lopez",
  "Grant",
  "Moretti",
  "Byrne",
];

const SOURCE_WEIGHTS: [LeadSource, number][] = [
  ["gbp", 34],
  ["google_organic", 33],
  ["direct", 10],
  ["chatgpt", 6],
  ["referral", 5],
  ["facebook", 3],
  ["perplexity", 2],
  ["gemini", 2],
  ["bing", 2],
  ["other", 3],
];

const REVIEW_TEXT: Record<number, string[]> = {
  5: [
    "Showed up fast and explained everything. Would call again.",
    "Fair price, clean work, and they were on time. Highly recommend.",
    "Very professional crew. They treated our house like their own.",
    "Great communication from the first call to the last day.",
    "Second time using them and just as good as the first.",
  ],
  4: ["Good job overall. Scheduling took a few days but the work was solid.", "Happy with the result, a bit pricier than I expected."],
  3: ["Work was fine but it took longer than they said."],
};

const ymd = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86400000);

export function generateSeed(anchorDate: Date = new Date()): SeedData {
  const rand = mulberry32(20261204);
  const r = (min: number, max: number) => min + rand() * (max - min);
  const ri = (min: number, max: number) => Math.floor(r(min, max + 1));
  const pick = <T>(arr: T[]) => arr[Math.floor(rand() * arr.length)];
  const weighted = <T>(w: [T, number][]) => {
    const total = w.reduce((s, [, n]) => s + n, 0);
    let x = rand() * total;
    for (const [v, n] of w) if ((x -= n) < 0) return v;
    return w[0][0];
  };
  let idn = 0;
  // Valid, unique, readable UUIDs: the prefix hints at the table, the counter makes it unique
  const uid = (prefix: string) => {
    const n = (++idn).toString(16);
    return `${(prefix + n).padStart(8, "0").slice(-8)}-0000-4000-8000-${n.padStart(12, "0")}`;
  };

  const today = new Date(Date.UTC(anchorDate.getUTCFullYear(), anchorDate.getUTCMonth(), anchorDate.getUTCDate()));
  // 6 full months plus the current month so far
  const start = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 6, 1));
  const days: Date[] = [];
  for (let d = start; d <= today; d = addDays(d, 1)) days.push(d);
  const monthIndex = (d: Date) => (d.getUTCFullYear() - start.getUTCFullYear()) * 12 + d.getUTCMonth() - start.getUTCMonth();

  const data: SeedData = {
    anchor: ymd(today),
    clients: [],
    clientsPrivate: [],
    clientUsers: [],
    domainRequests: [],
    signups: [{ user_id: "00000000-0000-4000-8000-00000000a001", email: "dana@harborview-hvac.example.com", created_at: addDays(today, -1).toISOString() }],
    sites: [],
    gsc: [],
    leads: [],
    formSpam: [],
    gbp: [],
    reviews: [],
    tickets: [],
    ticketMessages: [],
    workLog: [],
    workLogPrivate: [],
    tasks: [],
    revenue: [],
  };

  for (const s of SPECS) {
    data.clients.push({
      id: s.id,
      name: s.name,
      slug: s.slug,
      logo_url: null,
      website_url: `https://${s.domain}`,
      industry: s.industry,
      service_area: s.area,
      gsc_property: `sc-domain:${s.domain}`,
      gbp_location_id: null,
      status: "active",
      created_at: start.toISOString(),
    });
    data.clientsPrivate.push({ client_id: s.id, ...s.billing });
    data.clientUsers.push({
      user_id: s.contact.userId,
      client_id: s.id,
      first_name: s.contact.first,
      full_name: `${s.contact.first} ${s.contact.last}`,
      email: `${s.contact.first.toLowerCase()}@${s.domain}`,
    });
    data.sites.push({ id: uid("5"), client_id: s.id, domain: s.domain, lead_key: `demo${s.id.slice(-4)}`, stack: "nextjs", repo_url: null, hosting: "vercel" });

    // Search Console: one row per day per page/query, trending up with seasonality
    for (const d of days) {
      const m = monthIndex(d);
      const trend = Math.pow(s.growth, m) * s.seasonal[d.getUTCMonth()];
      const weekday = [0.75, 1.08, 1.1, 1.05, 1.05, 0.95, 0.8][d.getUTCDay()];
      for (const p of s.pages) {
        for (const q of p.queries) {
          const impressions = Math.max(0, Math.round((q.imp / 30) * trend * weekday * r(0.6, 1.4)));
          if (!impressions) continue;
          const position = Math.max(1, q.pos - m * 0.35 + r(-1.2, 1.2));
          const ctrBase = position < 2 ? 0.32 : position < 4 ? 0.14 : position < 8 ? 0.06 : position < 11 ? 0.025 : 0.008;
          const clicks = Math.round(impressions * ctrBase * r(0.5, 1.5));
          data.gsc.push({
            client_id: s.id,
            date: ymd(d),
            page: `https://${s.domain}${p.path}`,
            query: q.q,
            clicks,
            impressions,
            ctr: +(clicks / impressions).toFixed(4),
            position: +position.toFixed(2),
            device: "all",
            country: "usa",
          });
        }
      }
    }

    // Leads
    for (const d of days) {
      const m = monthIndex(d);
      const perDay = (s.leadsPerMonth * Math.pow(s.growth, m) * s.seasonal[d.getUTCMonth()]) / 30;
      let n = Math.floor(perDay) + (rand() < perDay % 1 ? 1 : 0);
      while (n-- > 0) {
        const type = weighted<Lead["type"]>([
          ["call", 70],
          ["form", 25],
          ["text", 5],
        ]);
        const source = weighted(SOURCE_WEIGHTS);
        const at = new Date(d.getTime() + ri(7, 19) * 3600000 + ri(0, 59) * 60000);
        if (at > anchorDate) continue;
        const ageDays = (today.getTime() - d.getTime()) / 86400000;
        const status: Lead["status"] =
          ageDays < 3
            ? weighted([
                ["new", 6],
                ["contacted", 3],
                ["booked", 1],
              ])
            : ageDays < 14
              ? weighted([
                  ["contacted", 3],
                  ["booked", 4],
                  ["won", 2],
                  ["lost", 1],
                ])
              : weighted([
                  ["won", 45],
                  ["lost", 40],
                  ["contacted", 15],
                ]);
        const answered = type !== "call" || rand() > 0.12;
        const name = rand() > 0.15 ? `${pick(FIRST)} ${pick(LAST)}` : null;
        const city = pick(s.area);
        const page = pick(s.pages);
        const topic = pick(s.callTopics);
        const known = source === "google_organic" || source === "chatgpt" || source === "perplexity";
        data.leads.push({
          id: uid("1e"),
          client_id: s.id,
          type,
          occurred_at: at.toISOString(),
          caller_number: `(732) 555-01${ri(0, 99).toString().padStart(2, "0")}`,
          caller_name: name,
          caller_city: city,
          duration_sec: type === "call" ? (answered ? ri(45, 620) : 0) : null,
          answered: type === "call" ? answered : null,
          recording_url: null,
          transcript: null,
          ai_summary:
            type === "call" && answered
              ? `${name?.split(" ")[0] ?? "The caller"} from ${city} called about ${topic}. They asked about timing and price and wanted someone out this week.`
              : type === "form"
                ? `Form request from ${city} about ${topic}.`
                : null,
          source,
          landing_page: source === "gbp" ? null : `https://${s.domain}${page.path}`,
          keyword: known && source === "google_organic" && rand() > 0.4 ? pick(page.queries).q : null,
          status,
          job_value: status === "won" ? Math.round(r(s.jobValue[0], s.jobValue[1]) / 10) * 10 : null,
        });
      }
    }

    // Google Business Profile: daily snapshot plus reviews
    let reviewCount = ri(18, 40);
    let ratingSum = reviewCount * 4.6;
    for (const d of days) {
      const m = monthIndex(d);
      if (rand() < (2.5 + m * 0.4) / 30) {
        const rating = weighted([
          [5, 82],
          [4, 13],
          [3, 5],
        ]);
        reviewCount++;
        ratingSum += rating;
        const created = new Date(Math.min(d.getTime() + ri(9, 21) * 3600000, anchorDate.getTime() - 3600000));
        const recent = (today.getTime() - d.getTime()) / 86400000 < 4;
        const first = pick(FIRST);
        data.reviews.push({
          id: uid("7e"),
          client_id: s.id,
          author: `${first} ${pick(LAST)[0]}.`,
          rating,
          text: pick(REVIEW_TEXT[rating]),
          created_at: created.toISOString(),
          reply: recent
            ? null
            : rating >= 4
              ? `Thank you, ${first}! We appreciate you choosing ${s.name}.`
              : `Thanks for the honest feedback, ${first}. We're working on our scheduling.`,
          replied_at: recent ? null : addDays(created, ri(0, 2)).toISOString(),
          sentiment: rating >= 4 ? "positive" : "neutral",
        });
      }
      const trend = Math.pow(s.growth, m) * s.seasonal[d.getUTCMonth()];
      data.gbp.push({
        client_id: s.id,
        date: ymd(d),
        rating: +(ratingSum / reviewCount).toFixed(2),
        review_count: reviewCount,
        calls: Math.round(r(0.2, 1.2) * trend * (s.leadsPerMonth / 20)),
        direction_requests: Math.round(r(0, 3) * trend),
        website_clicks: Math.round(r(1, 6) * trend),
      });
    }

    // Work log: 3 to 5 items a month
    for (let m = 0; m <= 6; m++) {
      const monthStart = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + m, 1));
      const items = m === 6 ? 2 : ri(3, 5);
      for (let i = 0; i < items; i++) {
        const w = s.workItems[(m * 3 + i) % s.workItems.length];
        const date = addDays(monthStart, Math.min(ri(1, 27), m === 6 ? Math.max(0, today.getUTCDate() - 1) : 27));
        const id = uid("3");
        const visible = rand() > 0.1;
        data.workLog.push({
          id,
          client_id: s.id,
          date: ymd(date),
          title: w.title,
          description_client: w.text,
          category: w.cat,
          visible_to_client: visible,
        });
        data.workLogPrivate.push({
          work_log_id: id,
          description_internal: visible ? "Logged from checklist." : "Internal cleanup, not worth showing the client.",
        });
      }
    }

    // Revenue per month
    for (let m = 0; m < 6; m++) {
      const monthStart = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + m, 1));
      const monthKey = ymd(monthStart).slice(0, 7);
      const won = data.leads.filter((l) => l.client_id === s.id && l.status === "won" && l.occurred_at.startsWith(monthKey));
      const commission = won.reduce((sum, l) => sum + (l.job_value ?? 0), 0) * s.billing.commission_rate;
      data.revenue.push({
        id: uid("9e"),
        client_id: s.id,
        month: ymd(monthStart),
        retainer: s.billing.retainer_amount,
        commission: Math.round(commission),
        paid: m < 5,
      });
    }
  }

  // Tickets in each status, with an internal note on some
  const ticketPlan: {
    c: number;
    title: string;
    body: string;
    status: Ticket["status"];
    priority: Ticket["priority"];
    ago: number;
    thread: [string, string, boolean][];
  }[] = [
    {
      c: 0,
      title: "Add our new 24/7 phone line to the site",
      body: "We got a new after-hours number: (732) 555-0142. Can you put it on the site and Google?",
      status: "in_progress",
      priority: "urgent",
      ago: 1,
      thread: [
        ["mike", "Got it. I'll have it on the site today and on Google by tonight.", false],
        ["mike", "GBP phone change can trigger re-verification. Update site first, then GBP.", true],
      ],
    },
    {
      c: 0,
      title: "Photos from the Manalapan basement job",
      body: "Sending pics from last week's job. Use whatever you want.",
      status: "done",
      priority: "normal",
      ago: 12,
      thread: [["mike", "Thanks Dana, these are great. I added 6 to the flooded basement page and 4 to Google.", false]],
    },
    {
      c: 0,
      title: "Can we show up for mold in Old Bridge?",
      body: "Getting more mold calls from Old Bridge. Can we target that?",
      status: "open",
      priority: "normal",
      ago: 2,
      thread: [],
    },
    {
      c: 1,
      title: "Change hours for winter",
      body: "Starting December we're Mon to Fri only, 8 to 4.",
      status: "waiting_on_client",
      priority: "normal",
      ago: 4,
      thread: [["mike", "Will do. Do you still want Saturday emergencies listed, or remove Saturday completely?", false]],
    },
    {
      c: 1,
      title: "Website contact form not working",
      body: "A customer said the form gave an error.",
      status: "done",
      priority: "urgent",
      ago: 30,
      thread: [
        ["mike", "Fixed. A plugin update broke it. I tested it twice and you got both emails.", false],
        ["mike", "Root cause: WP Mail SMTP update reset the API key. Pin plugin version.", true],
      ],
    },
    {
      c: 2,
      title: "Add a gallery page",
      body: "Customers keep asking to see more of our work. Could we have a gallery?",
      status: "open",
      priority: "normal",
      ago: 0,
      thread: [],
    },
    {
      c: 2,
      title: "New logo files",
      body: "My nephew redid the logo, attaching it.",
      status: "in_progress",
      priority: "normal",
      ago: 6,
      thread: [["mike", "Looks good. I'll swap it on the site and Google listing this week.", false]],
    },
  ];
  for (const t of ticketPlan) {
    const s = SPECS[t.c];
    const created = new Date(anchorDate.getTime() - t.ago * 86400000 - 5 * 3600000);
    const id = uid("71");
    data.tickets.push({
      id,
      client_id: s.id,
      created_by: s.contact.userId,
      title: t.title,
      body: t.body,
      priority: t.priority,
      status: t.status,
      category: null,
      due_date: null,
      created_at: created.toISOString(),
      updated_at: new Date(created.getTime() + 3 * 3600000).toISOString(),
    });
    t.thread.forEach(([, body, internal], i) => {
      data.ticketMessages.push({
        id: uid("72"),
        ticket_id: id,
        author_id: DEMO_ADMIN_ID,
        author_name: "Mike Lopez",
        body,
        internal,
        created_at: new Date(created.getTime() + (i + 1) * 2 * 3600000).toISOString(),
      });
    });
  }

  data.tasks.push(
    {
      id: uid("4a"),
      client_id: SPECS[0].id,
      title: "Reply to 2 new Google reviews",
      source: "daily_check",
      priority: "high",
      due_date: ymd(today),
      status: "open",
    },
    {
      id: uid("4a"),
      client_id: SPECS[1].id,
      title: '"gutter cleaning middletown nj" is at position 9. Improve the page',
      source: "daily_check",
      priority: "normal",
      due_date: ymd(addDays(today, 2)),
      status: "open",
    },
    {
      id: uid("4a"),
      client_id: SPECS[2].id,
      title: "Send November report",
      source: "manual",
      priority: "normal",
      due_date: ymd(addDays(today, 1)),
      status: "open",
    },
    {
      id: uid("4a"),
      client_id: null,
      title: "Renew DataForSEO credits",
      source: "manual",
      priority: "low",
      due_date: null,
      status: "open",
    },
  );

  // A few spam form posts per site so the portal spam folder has something in it
  const SPAM: Pick<FormSpam, "name" | "email" | "message" | "reason">[] = [
    { name: "Rank Boost", email: "sales@rankboost.example.com", message: "We can get you on page one of Google in 7 days. Reply for a free audit.", reason: "honeypot" },
    { name: null, email: "promo@example.com", message: "Cheap backlinks http://links.example.com http://more.example.com www.deals.example.com", reason: "links" },
    { name: "Web Design Team", email: "hello@redesign.example.com", message: "Your website looks outdated. We build new sites for $199.", reason: "honeypot" },
    { name: "Jessica", email: "jess@example.com", message: "Hi, check my profile http://a.example.com http://b.example.com http://c.example.com", reason: "links" },
  ];
  for (const site of data.sites) {
    SPAM.forEach((x, i) => {
      data.formSpam.push({
        id: uid("5a"),
        client_id: site.client_id,
        received_at: new Date(today.getTime() - (i * 6 + 1) * 86400000 + 13 * 3600000).toISOString(),
        phone: null,
        page: `https://${site.domain}/contact`,
        ...x,
      });
    });
  }

  return data;
}
