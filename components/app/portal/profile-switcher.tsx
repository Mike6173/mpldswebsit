"use client";

import { choosePortalClient } from "@/app/actions/auth";

/** Shown only when a client can see more than one business */
export function ProfileSwitcher({ current, options }: { current: string; options: { id: string; name: string }[] }) {
  return (
    <form action={choosePortalClient} className="text-right text-[13px] leading-tight text-ink-3">
      <label htmlFor="profile" className="hidden lg:block">
        Viewing
      </label>
      <select
        id="profile"
        name="client_id"
        key={current}
        defaultValue={current}
        onChange={(e) => e.target.form?.requestSubmit()}
        className="max-w-[46vw] truncate rounded-full border border-ink/15 bg-surface py-1.5 pl-3 pr-7 text-[14px] font-medium text-ink-2 lg:mt-0.5 lg:max-w-[240px]"
      >
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.name}
          </option>
        ))}
      </select>
    </form>
  );
}
