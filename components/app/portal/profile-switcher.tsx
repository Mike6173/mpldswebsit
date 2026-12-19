"use client";

import { useRouter } from "next/navigation";
import { choosePortalClient } from "@/app/actions/auth";

const ADD = "__add";

/** Domain picker under the logo (phones: above the page), like Search Console: your sites, then "Add a domain" */
export function ProfileSwitcher({ current, options, full }: { current: string | null; options: { id: string; name: string }[]; full?: boolean }) {
  const router = useRouter();
  return (
    <form action={choosePortalClient} className={full ? "w-full" : "min-w-0"}>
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
        className={`truncate rounded-lg border border-line bg-surface py-2 pl-3 pr-8 text-[14px] font-medium text-ink ${full ? "w-full" : "min-w-0 max-w-[46vw]"}`}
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
