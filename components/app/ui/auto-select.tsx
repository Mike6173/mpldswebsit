"use client";

/** A <select> that submits its form when changed. For filters and quick status edits. */
export function AutoSelect({ className, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} onChange={(e) => e.target.form?.requestSubmit()} className={className} />;
}
