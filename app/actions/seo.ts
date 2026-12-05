"use server";

import { requireAdmin } from "@/lib/app/auth";
import { checkPage, type PageCheck } from "@/lib/app/page-check";

export type PageCheckState = { result?: PageCheck; error?: string };

export async function runPageCheck(_: PageCheckState, f: FormData): Promise<PageCheckState> {
  await requireAdmin();
  const url = String(f.get("url") ?? "").trim();
  if (!url) return { error: "Enter a page address." };
  const r = await checkPage(url);
  return "error" in r ? { error: r.error } : { result: r };
}
