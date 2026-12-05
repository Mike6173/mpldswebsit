import type { NextRequest } from "next/server";
import { syncAll } from "@/lib/app/jobs/gsc-sync";
import { googleConfigured } from "@/lib/app/providers/gsc";
import { getSecret } from "@/lib/app/secrets";
import { GSC_SECRET } from "@/lib/app/providers/gsc";

// Vercel Cron, once a day: refresh Search Console numbers for every client.
export const maxDuration = 300;
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  if (request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) return new Response("Unauthorized", { status: 401 });
  if (!googleConfigured() || !(await getSecret(GSC_SECRET))) return Response.json({ skipped: "Search Console not connected" });
  return Response.json(await syncAll());
}
