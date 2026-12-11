"use client";

import { useActionState, useEffect, useRef } from "react";
import { adminReply, adminSetStatus, clientReply, createRequest, type TicketFormState } from "@/app/actions/tickets";
import { Button } from "@/components/app/ui/button";
import { Field, TextArea } from "@/components/app/ui/field";
import type { TicketStatus } from "@/lib/app/data/types";

function ErrorLine({ state }: { state: TicketFormState }) {
  if (!state.error) return null;
  return (
    <p role="alert" className="text-[15px] text-bad">
      {state.error}
    </p>
  );
}

/** Clear the form after a successful send (state comes back with no error) */
function useResetOnSuccess(state: TicketFormState, pending: boolean) {
  const ref = useRef<HTMLFormElement>(null);
  const wasPending = useRef(false);
  useEffect(() => {
    if (wasPending.current && !pending && !state.error) ref.current?.reset();
    wasPending.current = pending;
  }, [pending, state]);
  return ref;
}

export function NewRequestForm({ today }: { today: string }) {
  const [state, action, pending] = useActionState(createRequest, {});
  const v = state.values ?? {};
  return (
    // key: remount with the values they typed after an error, since React clears the form
    <form key={JSON.stringify(v)} action={action} className="grid gap-5">
      <Field id="title" name="title" label="What do you need?" required minLength={3} maxLength={140} defaultValue={v.title} placeholder="Update my hours on the website" />
      <TextArea
        id="body"
        name="body"
        label="Details"
        rows={5}
        maxLength={5000}
        defaultValue={v.body}
        hint="Links, wording, anything that helps. Optional."
      />
      <Field
        id="due_date"
        name="due_date"
        type="date"
        min={today}
        defaultValue={v.due_date}
        label="Need it by"
        hint="Optional. I get a reminder each day for the last 3 days before this date."
        className="max-w-[220px]"
      />
      <label className="flex items-start gap-3 text-[15px] text-ink-2">
        <input type="checkbox" name="urgent" defaultChecked={v.urgent === "on"} className="mt-1 size-4 accent-ink" />
        <span>
          This is urgent
          <span className="block text-[13px] text-ink-3">Like the site is down or a phone number is wrong.</span>
        </span>
      </label>
      <Button type="submit" size="lg" disabled={pending} className="justify-self-start">
        {pending ? "Sending..." : "Send request"}
      </Button>
      <ErrorLine state={state} />
    </form>
  );
}

export function ClientReplyForm({ ticketId }: { ticketId: string }) {
  const [state, action, pending] = useActionState(clientReply, {});
  const ref = useResetOnSuccess(state, pending);
  return (
    <form ref={ref} action={action} className="grid gap-4">
      <input type="hidden" name="ticket_id" value={ticketId} />
      <TextArea id="reply" name="body" label="Add a message" rows={4} maxLength={5000} required />
      <Button type="submit" disabled={pending} className="justify-self-start">
        {pending ? "Sending..." : "Send"}
      </Button>
      <ErrorLine state={state} />
    </form>
  );
}

export function AdminReplyForm({ ticketId, isDone }: { ticketId: string; isDone: boolean }) {
  const [state, action, pending] = useActionState(adminReply, {});
  const ref = useResetOnSuccess(state, pending);
  return (
    <form ref={ref} action={action} className="grid gap-3">
      <input type="hidden" name="ticket_id" value={ticketId} />
      <TextArea
        id="admin-reply"
        name="body"
        label="Message"
        rows={5}
        maxLength={5000}
        compact
        hint="Reply emails the client. Internal note stays private. Mark done emails the client that it's finished, with this message as the note."
      />
      <div className="flex flex-wrap gap-2">
        <Button type="submit" name="intent" value="reply" size="sm" disabled={pending}>
          Reply to client
        </Button>
        <Button type="submit" name="intent" value="note" size="sm" variant="ghost" disabled={pending}>
          Internal note
        </Button>
        {!isDone && (
          <Button type="submit" name="intent" value="done" size="sm" variant="ghost" disabled={pending} className="border-good/40 text-good hover:border-good hover:bg-good">
            Mark done and email client
          </Button>
        )}
      </div>
      {pending && <p className="text-[13px] text-ink-3">Saving...</p>}
      <ErrorLine state={state} />
    </form>
  );
}

export function StatusSelect({ ticketId, status, labels }: { ticketId: string; status: TicketStatus; labels: Record<TicketStatus, string> }) {
  return (
    <form action={adminSetStatus} className="flex items-center gap-2">
      <input type="hidden" name="ticket_id" value={ticketId} />
      <label htmlFor="status" className="text-[13px] text-ink-3">
        Status
      </label>
      <select
        id="status"
        name="status"
        key={status /* remount when the saved status changes */}
        defaultValue={status}
        onChange={(e) => {
          if (e.target.value === "done" && !confirm("Mark done? This emails the client that it's finished.")) {
            e.target.value = status;
            return;
          }
          e.target.form?.requestSubmit();
        }}
        className="rounded-lg border border-line bg-surface px-2 py-1.5 text-[13px]"
      >
        {(Object.keys(labels) as TicketStatus[]).map((s) => (
          <option key={s} value={s}>
            {labels[s]}
          </option>
        ))}
      </select>
    </form>
  );
}
