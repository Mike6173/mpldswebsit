"use client";

import { useState } from "react";
import { track } from "@/components/tracker";
import { EMAIL, FORMSPREE } from "@/lib/site";

const NEEDS = ["Website", "Online store", "App", "Social media", "Tech / AI help", "Not sure yet"];

type Status = "idle" | "sending" | "sent" | "error";

async function send(data: Record<string, string>) {
  const res = await fetch(FORMSPREE, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Form failed");
}

const field = "w-full border border-gray-400 bg-white px-4 py-3 text-[16px] text-ink placeholder:text-gray-500 focus:border-navy focus:outline-none";
const label = "mb-1.5 block text-[15px] font-semibold text-navy";

export function QuoteForm() {
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (fd.get("_gotcha")) return;
    const need = String(fd.get("need") ?? "Not picked");
    setStatus("sending");
    try {
      await send({
        _subject: `New quote request from ${fd.get("name")}`,
        name: String(fd.get("name") ?? ""),
        email: String(fd.get("email") ?? ""),
        phone: String(fd.get("phone") ?? ""),
        business: String(fd.get("business") ?? ""),
        town: String(fd.get("town") ?? ""),
        need,
        message: String(fd.get("message") ?? ""),
      });
      track("form_submit", need);
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="border-t-4 border-accent bg-paper p-8">
        <p className="font-heading text-2xl font-extrabold text-navy">Got it, thanks.</p>
        <p className="mt-2 text-gray-700">I&apos;ll get back to you soon, usually within a day.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5">
      <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <div>
        <label htmlFor="need" className={label}>What do you need?</label>
        <select id="need" name="need" className={field} defaultValue="">
          <option value="" disabled>Pick one</option>
          {NEEDS.map((n) => <option key={n}>{n}</option>)}
        </select>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={label}>Your name</label>
          <input id="name" name="name" required autoComplete="name" className={field} />
        </div>
        <div>
          <label htmlFor="phone" className={label}>Phone <span className="font-normal text-gray-600">(optional)</span></label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" className={field} />
        </div>
        <div>
          <label htmlFor="email" className={label}>Email</label>
          <input id="email" name="email" type="email" required autoComplete="email" className={field} />
        </div>
        <div>
          <label htmlFor="business" className={label}>Business <span className="font-normal text-gray-600">(optional)</span></label>
          <input id="business" name="business" autoComplete="organization" className={field} />
        </div>
      </div>

      <div>
        <label htmlFor="town" className={label}>Town <span className="font-normal text-gray-600">(optional)</span></label>
        <input id="town" name="town" placeholder="Marlboro, Manalapan, Holmdel..." className={field} />
      </div>

      <div>
        <label htmlFor="message" className={label}>What&apos;s going on?</label>
        <textarea id="message" name="message" rows={4} required placeholder="A couple sentences is fine. What do you have now, and what do you want?" className={`${field} resize-y`} />
      </div>

      {status === "error" && (
        <p role="alert" className="text-[15px] text-accent-dark">
          That didn&apos;t go through. Try again, or email me at <a href={`mailto:${EMAIL}`} className="underline">{EMAIL}</a>.
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="inline-flex w-full items-center justify-center bg-accent hover:bg-accent-dark px-7 py-4 text-lg font-bold text-white disabled:opacity-60 sm:w-auto"
      >
        {status === "sending" ? "Sending..." : "Send it"}
      </button>
    </form>
  );
}

export function NewsletterForm() {
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (fd.get("_gotcha")) return;
    setStatus("sending");
    try {
      await send({ _subject: "Newsletter signup", email: String(fd.get("email") ?? ""), type: "newsletter" });
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  if (status === "sent") return <p className="text-lg font-semibold">You&apos;re on the list. Thanks!</p>;

  return (
    <form onSubmit={onSubmit} className="max-w-lg">
      <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <label htmlFor="nl-email" className="sr-only">Email</label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input id="nl-email" name="email" type="email" required placeholder="you@email.com" autoComplete="email" className={field} />
        <button type="submit" disabled={status === "sending"} className="shrink-0 bg-accent hover:bg-accent-dark px-6 py-3 font-bold text-white disabled:opacity-60">
          {status === "sending" ? "Adding..." : "Sign me up"}
        </button>
      </div>
      {status === "error" && <p role="alert" className="mt-3 text-[15px] text-accent-dark">Something went wrong. Try again in a minute.</p>}
    </form>
  );
}
