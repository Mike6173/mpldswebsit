"use client";

import { useRouter } from "next/navigation";
import { choosePortalClient } from "@/app/actions/auth";

const ADD = "__add";

/** Domain picker in the header, like Search Console: your sites, then "Add a domain" */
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
        className={`truncate rounded-full border border-white/15 bg-white/10 py-2 pl-3.5 pr-8 text-[14px] font-medium text-white [&>option]:text-ink ${full ? "w-full" : "min-w-0 max-w-[46vw]"}`}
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
