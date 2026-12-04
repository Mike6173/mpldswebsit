import { cn } from "@/lib/utils";

export function Field({
  label,
  hint,
  id,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string; id: string }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-[15px] font-medium text-ink">
        {label}
      </label>
      <input
        id={id}
        className={cn(
          "mt-2 block w-full rounded-xl border border-ink/15 bg-surface px-4 py-3.5 text-[16px] text-ink placeholder:text-ink-3",
          "transition-colors focus:border-ink focus:outline-none focus-visible:outline-2 focus-visible:outline-accent",
        )}
        {...props}
      />
      {hint && <p className="mt-1.5 text-[13px] text-ink-3">{hint}</p>}
    </div>
  );
}

export function TextArea({
  label,
  hint,
  id,
  className,
  compact,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; hint?: string; id: string; compact?: boolean }) {
  return (
    <div className={className}>
      <label htmlFor={id} className={cn("block font-medium text-ink", compact ? "text-[13px]" : "text-[15px]")}>
        {label}
      </label>
      <textarea
        id={id}
        className={cn(
          "mt-2 block w-full resize-y border border-ink/15 bg-surface text-ink placeholder:text-ink-3",
          "transition-colors focus:border-ink focus:outline-none focus-visible:outline-2 focus-visible:outline-accent",
          compact ? "rounded-lg px-3 py-2 text-[14px]" : "rounded-xl px-4 py-3.5 text-[16px]",
        )}
        {...props}
      />
      {hint && <p className="mt-1.5 text-[13px] text-ink-3">{hint}</p>}
    </div>
  );
}
