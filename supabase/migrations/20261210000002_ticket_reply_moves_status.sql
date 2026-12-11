-- When a client writes on a request, the ball is back with Mike:
-- waiting_on_client goes to in_progress, done goes back to open.
-- Clients can't update tickets under RLS, so this runs as a trigger.
-- Any visible message also bumps updated_at so the board can sort by activity.

create or replace function public.ticket_message_moves_status() returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  author_is_admin boolean;
begin
  if new.internal then
    return new;
  end if;
  select exists (select 1 from public.profiles p where p.user_id = new.author_id and p.role = 'admin') into author_is_admin;
  update public.tickets t
     set status = case
                    when author_is_admin then t.status
                    when t.status = 'waiting_on_client' then 'in_progress'
                    when t.status = 'done' then 'open'
                    else t.status
                  end
   where t.id = new.ticket_id;
  return new;
end $$;

revoke all on function public.ticket_message_moves_status() from public, anon, authenticated;

create trigger ticket_messages_move_status after insert on public.ticket_messages
  for each row execute function public.ticket_message_moves_status();
