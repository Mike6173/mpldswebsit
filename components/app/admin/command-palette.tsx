"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import * as Dialog from "@radix-ui/react-dialog";
import { ADMIN_NAV } from "@/lib/app/nav";

type ClientLink = { slug: string; name: string };

/** Cmd/Ctrl+K palette, plus "g then key" shortcuts (g h = Home, g c = Clients ...). */
export function CommandPalette({ clients }: { clients: ClientLink[] }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    let pendingG = false;
    let timer: number | undefined;
    const typing = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      return !!el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
        return;
      }
      if (typing(e) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (pendingG) {
        pendingG = false;
        const hit = ADMIN_NAV.find((n) => n.key === e.key);
        if (hit) router.push(`/admin/${hit.slug}`);
        return;
      }
      if (e.key === "g") {
        pendingG = true;
        window.clearTimeout(timer);
        timer = window.setTimeout(() => (pendingG = false), 900);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-command-palette", () => setOpen(true));
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[90] bg-ink/30" />
        <Dialog.Content className="fixed left-1/2 top-[12vh] z-[100] w-[min(640px,calc(100vw-24px))] -translate-x-1/2 overflow-hidden rounded-2xl border border-black/5 bg-surface shadow-[var(--shadow-pop)]">
          <Dialog.Title className="sr-only">Command palette</Dialog.Title>
          <Dialog.Description className="sr-only">Jump to a section or a client.</Dialog.Description>
          <Command label="Command palette" className="work-mode">
            <Command.Input
              autoFocus
              placeholder="Jump to a section or client..."
              className="w-full border-b border-line bg-transparent px-4 py-3.5 text-[15px] outline-none placeholder:text-ink-3"
            />
            <Command.List className="max-h-[60vh] overflow-y-auto p-2">
              <Command.Empty className="px-3 py-6 text-center text-ink-3">Nothing matches.</Command.Empty>
              <Command.Group
                heading="Go to"
                className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[12px] [&_[cmdk-group-heading]]:text-ink-3"
              >
                {ADMIN_NAV.map((n) => (
                  <Command.Item
                    key={n.slug}
                    value={`go ${n.label}`}
                    onSelect={() => go(`/admin/${n.slug}`)}
                    className="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 data-[selected=true]:bg-paper"
                  >
                    <span>{n.label}</span>
                    <kbd className="font-mono text-[12px] text-ink-3">g {n.key}</kbd>
                  </Command.Item>
                ))}
              </Command.Group>
              <Command.Group
                heading="Clients"
                className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[12px] [&_[cmdk-group-heading]]:text-ink-3"
              >
                {clients.map((c) => (
                  <Command.Item
                    key={c.slug}
                    value={`client ${c.name}`}
                    onSelect={() => go(`/admin/clients/${c.slug}`)}
                    className="cursor-pointer rounded-lg px-3 py-2 data-[selected=true]:bg-paper"
                  >
                    {c.name}
                  </Command.Item>
                ))}
              </Command.Group>
            </Command.List>
          </Command>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
