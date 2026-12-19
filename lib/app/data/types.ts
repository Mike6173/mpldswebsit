// Row types shared by the Supabase data layer and the demo (seed) data layer.
// Keep in step with supabase/migrations.

export type Role = "admin" | "client";
export type LeadSource =
  "google_organic" | "gbp" | "chatgpt" | "perplexity" | "gemini" | "bing" | "facebook" | "direct" | "referral" | "paid" | "other";
export type LeadStatus = "new" | "contacted" | "booked" | "won" | "lost";
export type TicketStatus = "open" | "in_progress" | "waiting_on_client" | "done";
export type WorkCategory = "content" | "technical" | "gbp" | "citations" | "reviews" | "links" | "other";

export interface Client {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  website_url: string | null;
  industry: string | null;
  service_area: string[];
  gsc_property: string | null;
  gbp_location_id: string | null;
  status: "active" | "paused" | "prospect";
  created_at: string;
}

export interface ClientPrivate {
  client_id: string;
  billing_model: "retainer" | "commission" | "both";
  retainer_amount: number;
  commission_rate: number;
  notes_internal: string | null;
}

export interface Site {
  id: string;
  client_id: string;
  domain: string;
  stack: "nextjs" | "shopify" | "wordpress" | "other";
  repo_url: string | null;
  hosting: string | null;
  lead_key?: string;
}

export interface GscDaily {
  client_id: string;
  date: string;
  page: string;
  query: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
  device: string;
  country: string;
}

export interface Lead {
  id: string;
  client_id: string;
  type: "call" | "form" | "text" | "chat";
  occurred_at: string;
  caller_number: string | null;
  caller_name: string | null;
  caller_city: string | null;
  duration_sec: number | null;
  answered: boolean | null;
  recording_url: string | null;
  transcript: string | null;
  ai_summary: string | null;
  source: LeadSource;
  landing_page: string | null;
  keyword: string | null;
  status: LeadStatus;
  job_value: number | null;
  email?: string | null;
  message?: string | null;
}

/** A website form submission caught as spam. Never a lead. */
export interface FormSpam {
  id: string;
  client_id: string;
  received_at: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  message: string | null;
  page: string | null;
  reason: "honeypot" | "links";
}

export interface GbpMetric {
  client_id: string;
  date: string;
  rating: number;
  review_count: number;
  calls: number;
  direction_requests: number;
  website_clicks: number;
}

export interface Review {
  id: string;
  client_id: string;
  author: string;
  rating: number;
  text: string;
  created_at: string;
  reply: string | null;
  replied_at: string | null;
  sentiment: "positive" | "neutral" | "negative";
}

export interface Ticket {
  id: string;
  client_id: string;
  created_by: string | null;
  title: string;
  body: string | null;
  priority: "normal" | "urgent";
  status: TicketStatus;
  category: string | null;
  /** "Need it by" date the client picked, YYYY-MM-DD */
  due_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface TicketMessage {
  id: string;
  ticket_id: string;
  author_id: string | null;
  author_name: string;
  body: string;
  internal: boolean;
  created_at: string;
}

export interface WorkLog {
  id: string;
  client_id: string;
  date: string;
  title: string;
  description_client: string;
  category: WorkCategory;
  visible_to_client: boolean;
}

export interface WorkLogPrivate {
  work_log_id: string;
  description_internal: string;
}

export interface Task {
  id: string;
  client_id: string | null;
  title: string;
  source: "daily_check" | "ticket" | "manual" | "agent";
  priority: "low" | "normal" | "high" | "urgent";
  due_date: string | null;
  status: "open" | "done";
}

export interface InvoiceRevenue {
  id: string;
  client_id: string;
  month: string;
  retainer: number;
  commission: number;
  paid: boolean;
}

/** Who is signed in, resolved from Supabase Auth or the demo cookie. */
export interface Viewer {
  userId: string;
  role: Role;
  name: string;
  firstName: string;
  email: string;
  clientIds: string[];
  demo: boolean;
}
