export function NoProfile({ name }: { name: string }) {
  return (
    <div className="max-w-2xl">
      <h1 className="text-[clamp(2rem,5vw,3.25rem)]">Hi {name}</h1>
      <p className="mt-4 text-lg text-ink-2">Your account isn&apos;t linked to a business yet. Mike will set it up shortly.</p>
    </div>
  );
}
