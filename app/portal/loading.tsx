export default function Loading() {
  return (
    <div aria-busy="true" aria-live="polite">
      <div className="h-12 w-full max-w-2xl animate-pulse rounded-xl bg-black/5" />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-32 animate-pulse rounded-[24px] bg-black/[0.04]" />
        ))}
      </div>
      <span className="sr-only">Loading</span>
    </div>
  );
}
