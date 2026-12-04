"use client";

export function AdminTopbar({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
      <h1 className="text-[22px] font-semibold">{title}</h1>
      <div className="flex items-center gap-2">
        {children}
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event("open-command-palette"))}
          className="flex items-center gap-3 rounded-lg border border-line bg-surface px-3 py-1.5 text-[13px] text-ink-3 transition-colors hover:border-ink/30 hover:text-ink"
        >
          Jump to...
          <kbd className="font-mono text-[11px]">⌘K</kbd>
        </button>
      </div>
    </div>
  );
}
