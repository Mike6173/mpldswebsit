import { cn } from "@/lib/utils";

// Building blocks for the admin CRM look: white panels on a light gray page,
// solid color status labels, compact tables. Admin only; the website and portal keep their own look.

export function PageHeader({ title, sub, actions }: { title: React.ReactNode; sub?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="truncate text-[22px] font-semibold text-ink">{title}</h1>
        {sub && <div className="mt-1 text-[13px] text-ink-3">{sub}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({
  title,
  note,
  actions,
  children,
  className,
  bodyClassName,
  id,
}: {
  title?: React.ReactNode;
  note?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  id?: string;
}) {
  return (
    <section id={id} className={cn("rounded-2xl border border-crm-line bg-surface shadow-[0_1px_2px_rgb(15_17_21/0.04)]", className)}>
      {(title || actions) && (
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-crm-line px-4 py-3">
          <h2 className="text-[14px] font-semibold text-ink">
            {title}
            {note != null && <span className="ml-2 font-normal text-ink-3">{note}</span>}
          </h2>
          {actions && <div className="flex items-center gap-2 text-[13px]">{actions}</div>}
        </header>
      )}
      <div className={cn("overflow-x-auto px-4 py-3", bodyClassName)}>{children}</div>
    </section>
  );
}

export type Tone = "new" | "progress" | "waiting" | "done" | "stuck" | "idle";

const TONE: Record<Tone, string> = {
  new: "bg-st-new",
  progress: "bg-st-progress",
  waiting: "bg-st-waiting",
  done: "bg-st-done",
  stuck: "bg-st-stuck",
  idle: "bg-st-idle",
};

/** Client profile status, as a label */
export const CLIENT_STATUS: Record<string, [Tone, string]> = {
  active: ["done", "Active"],
  paused: ["waiting", "Paused"],
  prospect: ["new", "Prospect"],
};

/** Request status, as a label */
export const TICKET_STATUS: Record<string, [Tone, string]> = {
  open: ["new", "New"],
  in_progress: ["progress", "In progress"],
  waiting_on_client: ["waiting", "Waiting on client"],
  done: ["done", "Done"],
};

/** Solid color status label, like a board status cell */
export function StatusLabel({ tone, children, className }: { tone: Tone; children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex min-w-[92px] items-center justify-center rounded px-2 py-1 text-[12px] font-medium text-white", TONE[tone], className)}>
      {children}
    </span>
  );
}

export function StatCard({ label, value, detail, tone }: { label: string; value: React.ReactNode; detail?: React.ReactNode; tone?: "good" | "bad" }) {
  return (
    <div className="rounded-2xl border border-crm-line bg-surface px-4 py-3 shadow-[0_1px_2px_rgb(15_17_21/0.04)]">
      <p className="text-[12px] text-ink-3">{label}</p>
      <p className="tnum mt-1 text-[24px] font-semibold text-ink">{value}</p>
      {detail && <p className={cn("tnum mt-0.5 text-[12px]", tone === "good" ? "text-good" : tone === "bad" ? "text-bad" : "text-ink-3")}>{detail}</p>}
    </div>
  );
}

export const crmButton = {
  primary: "inline-flex items-center justify-center gap-1.5 rounded-md bg-st-new px-3 py-1.5 text-[13px] font-medium text-white transition-colors hover:brightness-95",
  secondary: "inline-flex items-center justify-center gap-1.5 rounded-md border border-crm-line bg-surface px-3 py-1.5 text-[13px] font-medium text-ink transition-colors hover:bg-crm-head",
};

/** Table head row and cells for panel tables */
export const crmTable = {
  table: "w-full text-left text-[13px]",
  thead: "bg-crm-head text-[12px] text-ink-3",
  th: "px-4 py-2 font-medium",
  tr: "border-t border-crm-line hover:bg-crm-head/60",
  td: "px-4 py-2.5 align-middle",
};
