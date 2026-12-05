import "server-only";
import { io } from "next/cache";
import { generateSeed, DEMO_ADMIN_ID, type SeedData } from "@/lib/app/seed/generate";
import type { Viewer } from "@/lib/app/data/types";

// One in-memory copy of the seed per server process. Kept on globalThis because
// route handlers and pages can load separate copies of this module.
const store = globalThis as unknown as { __mpldsDemo?: SeedData };
export async function demoData(): Promise<SeedData> {
  await io(); // reads the clock, so it must run per request
  if (!store.__mpldsDemo || store.__mpldsDemo.anchor !== new Date().toISOString().slice(0, 10)) store.__mpldsDemo = generateSeed();
  return store.__mpldsDemo;
}

export async function demoViewer(cookie: string | undefined): Promise<Viewer | null> {
  if (!cookie) return null;
  if (cookie === "admin") {
    return {
      userId: DEMO_ADMIN_ID,
      role: "admin",
      name: "Mike Lopez",
      firstName: "Mike",
      email: "admin@example.com",
      clientIds: [],
      demo: true,
    };
  }
  const links = (await demoData()).clientUsers.filter((x) => x.user_id === cookie);
  const u = links[0];
  if (!u) return null;
  return {
    userId: u.user_id,
    role: "client",
    name: u.full_name,
    firstName: u.first_name,
    email: u.email,
    clientIds: links.map((l) => l.client_id),
    demo: true,
  };
}
