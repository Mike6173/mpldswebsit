export default function Loading() {
  return (
    <div aria-busy="true" aria-live="polite">
      <div className="h-8 w-48 animate-pulse rounded-lg bg-black/5" />
      <div className="mt-6 grid gap-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-9 animate-pulse rounded-lg bg-black/[0.04]" />
        ))}
      </div>
      <span className="sr-only">Loading</span>
    </div>
  );
}
