import Link from "next/link";
import { io } from "next/cache";
import { Panel, StatusLabel, TICKET_STATUS } from "@/components/app/admin/crm";
import { DeleteForm, Label, SubmitButton, field } from "@/components/app/admin/kit";
import { addTask, deleteTask, setTaskStatus } from "@/app/actions/admin";
import { list } from "@/lib/app/data/store";
import { listTickets } from "@/lib/app/data/tickets";
import type { Client, Task, Viewer } from "@/lib/app/data/types";
import { fmtDay, needBy, nyToday } from "@/lib/app/format";
import { cn } from "@/lib/utils";

/** Right column of a client record: their open requests and to-dos */
export async function ClientSide({ viewer, client }: { viewer: Viewer; client: Client }) {
  const [tickets, tasks] = await Promise.all([
    listTickets(viewer),
    list<Task>(viewer, "tasks", { filters: [["client_id", "eq", client.id], ["status", "eq", "open"]], order: ["due_date", "asc"] }),
  ]);
  await io();
  const today = nyToday();
  const open = tickets.filter((t) => t.client_id === client.id && t.status !== "done");

  return (
    <div className="grid content-start gap-5">
      <Panel title="Open requests" note={open.length || undefined} bodyClassName="p-0">
        {open.length === 0 ? (
          <p className="px-4 py-4 text-[13px] text-ink-3">None right now.</p>
        ) : (
          <ul>
            {open.map((t) => {
              const [tone, label] = TICKET_STATUS[t.status];
              return (
                <li key={t.id} className="border-t border-crm-line first:border-t-0">
                  <Link href={`/admin/tickets/${t.id}`} className="block px-4 py-2.5 hover:bg-crm-head">
                    <span className="block font-medium">{t.title}</span>
                    <span className="mt-1 flex flex-wrap items-center gap-2 text-[12px] text-ink-3">
                      <StatusLabel tone={tone} className="min-w-0 py-0.5">
                        {label}
                      </StatusLabel>
                      {t.due_date && <span className={needBy(t.due_date, today).late ? "text-bad" : "text-warn"}>{needBy(t.due_date, today).text}</span>}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>

      <Panel id="tasks" title="To do" note={tasks.length || undefined} bodyClassName="p-0">
        <form action={addTask} className="grid gap-2 border-b border-crm-line px-4 py-3">
          <input type="hidden" name="client_id" value={client.id} />
          <input type="hidden" name="priority" value="normal" />
          <Label text="New task">
            <input name="title" required maxLength={200} className={field} />
          </Label>
          <div className="flex items-end gap-2">
            <Label text="Due" className="flex-1">
              <input type="date" name="due_date" className={field} />
            </Label>
            <SubmitButton>Add</SubmitButton>
          </div>
        </form>
        {tasks.length === 0 ? (
          <p className="px-4 py-4 text-[13px] text-ink-3">Nothing to do.</p>
        ) : (
          <ul>
            {tasks.map((t) => {
              const late = t.due_date && t.due_date < today;
              return (
                <li key={t.id} className="flex items-center gap-2.5 border-t border-crm-line px-4 py-2 text-[13px] first:border-t-0">
                  <form action={setTaskStatus}>
                    <input type="hidden" name="id" value={t.id} />
                    <input type="hidden" name="status" value="done" />
                    <button type="submit" aria-label={`Mark "${t.title}" done`} className="block size-4 rounded border border-ink-3/50 hover:border-st-done hover:bg-st-done/15" />
                  </form>
                  <span className="min-w-0 flex-1">{t.title}</span>
                  {t.due_date && <span className={cn("tnum text-[12px]", late ? "font-medium text-bad" : "text-ink-3")}>{fmtDay(`${t.due_date}T12:00:00`)}</span>}
                  <DeleteForm action={deleteTask} fields={{ id: t.id }} what="this task" />
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </div>
  );
}
