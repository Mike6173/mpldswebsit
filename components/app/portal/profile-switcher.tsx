"use client";

import { useRouter } from "next/navigation";
import { choosePortalClient } from "@/app/actions/auth";

const ADD = "__add";

/** Domain picker in the header, like Search Console: your sites, then "Add a domain" */
export function ProfileSwitcher({ current, options }: { current: string | null; options: { id: string; name: string }[] }) {
  const router = useRouter();
  return (
    <form action={choosePortalClient} className="min-w-0 text-right text-[13px] leading-tight text-ink-3">
      <label htmlFor="profile" className="sr-only">
        Website
      </label>
      <select
        id="profile"
        name="client_id"
        key={current ?? "none"}
        defaultValue={current ?? ""}
        onChange={(e) => {
          if (e.target.value !== ADD) return e.target.form?.requestSubmit();
          e.target.value = current ?? "";
          router.push("/portal/domains");
        }}
        className="min-w-0 max-w-[40vw] truncate sm:max-w-[46vw] rounded-full border border-ink/15 bg-surface py-1.5 pl-3 pr-7 text-[14px] font-medium text-ink-2 lg:max-w-[260px]"
      >
        {!current && <option value="">No website yet</option>}
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.name}
          </option>
        ))}
        <option value={ADD}>Add a domain</option>
      </select>
    </form>
  );
}
