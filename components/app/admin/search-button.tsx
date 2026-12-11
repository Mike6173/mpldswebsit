"use client";

/** Top bar search. Opens the Cmd/Ctrl+K palette. */
export function SearchButton() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event("open-command-palette"))}
      className="flex w-full max-w-md items-center justify-between gap-3 rounded-md border border-crm-line bg-crm-head px-3 py-1.5 text-[13px] text-ink-3 transition-colors hover:border-ink-3/40"
    >
      Search clients and pages
      <kbd className="font-mono text-[11px]">⌘K</kbd>
    </button>
  );
}
