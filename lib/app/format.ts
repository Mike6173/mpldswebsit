export function pctChange(current: number, previous: number): number | null {
  if (!previous) return null;
  return ((current - previous) / previous) * 100;
}

export const fmtInt = (n: number) => new Intl.NumberFormat("en-US").format(Math.round(n));
export const fmtMoney = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

/** "Dec 4, 2:15 PM" in Mike's time zone */
export const fmtWhen = (iso: string) =>
  new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/New_York" });
export const fmtDay = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "America/New_York" });
/** "2026-11-01" to "November 2026" */
export const monthLabel = (m: string) => new Date(`${m.slice(0, 7)}-15T12:00:00Z`).toLocaleString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
/** The UTC instant of midnight in New York on a "2026-11-01" date (handles daylight saving) */
export function nyMidnight(day: string): Date {
  const [y, m, d] = day.slice(0, 10).split("-").map(Number);
  const probe = new Date(Date.UTC(y, m - 1, d, 5)); // 1 AM or midnight NY, before any 2 AM switch
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" })
      .formatToParts(probe)
      .map((x) => [x.type, Number(x.value)]),
  );
  const offset = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - probe.getTime();
  return new Date(Date.UTC(y, m - 1, d) - offset);
}

/** A calendar month in New York time, as [start, end) UTC ISO strings. month = "2026-11-01" */
export function nyMonthRange(month: string): { from: string; to: string } {
  const [y, m] = month.slice(0, 7).split("-").map(Number);
  const next = `${m === 12 ? y + 1 : y}-${String(m === 12 ? 1 : m + 1).padStart(2, "0")}-01`;
  return { from: nyMidnight(`${month.slice(0, 7)}-01`).toISOString(), to: nyMidnight(next).toISOString() };
}

/** Last month in New York time as "2026-11-01" */
export function nyLastMonth(now = new Date()): string {
  const [y, m] = nyToday(now).split("-").map(Number);
  return m === 1 ? `${y - 1}-12-01` : `${y}-${String(m - 1).padStart(2, "0")}-01`;
}

/** Today's date in New York as "2026-12-10". Call `await io()` first in a server component. */
export const nyToday = (now = new Date()) => now.toLocaleDateString("en-CA", { timeZone: "America/New_York" });

/**
 * "Need by Dec 12", "Due today" or "Overdue, was Dec 1". Pass today (nyToday()) to get the
 * late and today wording; without it the date is just shown.
 */
export function needBy(d: string, today?: string): { text: string; late: boolean } {
  const day = fmtDay(`${d}T12:00:00-05:00`);
  if (today && d < today) return { text: `Overdue, was ${day}`, late: true };
  if (today && d === today) return { text: "Due today", late: true };
  return { text: `Need by ${day}`, late: false };
}
export const fmtNeedBy = (d: string, today?: string) => needBy(d, today).text;
