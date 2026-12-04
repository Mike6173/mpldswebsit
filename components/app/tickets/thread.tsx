import type { TicketMessage, TicketStatus } from "@/lib/app/data/types";
import { fmtWhen } from "@/lib/app/format";
import { cn } from "@/lib/utils";

const STATUS_COLOR: Record<TicketStatus, string> = {
  open: "text-accent",
  in_progress: "text-ink",
  waiting_on_client: "text-warn",
  done: "text-good",
};

/** Status as colored text with a small dot. No pill. */
export function StatusText({ status, label, className }: { status: TicketStatus; label: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 font-medium", STATUS_COLOR[status], className)}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}

/** The conversation under a request. Internal notes (admin only) get a yellow note background. */
export function Thread({ messages, compact }: { messages: TicketMessage[]; compact?: boolean }) {
  if (!messages.length) return null;
  return (
    <ol className="border-t border-line">
      {messages.map((m) => (
        <li
          key={m.id}
          className={cn(
            "border-b border-line",
            compact ? "py-3" : "py-5",
            m.internal && "border-l-2 border-l-note-line bg-note px-3",
          )}
        >
          <p className={cn("flex flex-wrap items-baseline gap-x-3 text-ink-3", compact ? "text-[12px]" : "text-[14px]")}>
            <span className="font-medium text-ink">{m.author_name}</span>
            <time dateTime={m.created_at}>{fmtWhen(m.created_at)}</time>
            {m.internal && <span className="font-medium text-warn">Internal note, client can&apos;t see this</span>}
          </p>
          <p className={cn("mt-1.5 whitespace-pre-wrap text-ink", compact ? "text-[14px]" : "text-[16px] leading-relaxed")}>{m.body}</p>
        </li>
      ))}
    </ol>
  );
}
