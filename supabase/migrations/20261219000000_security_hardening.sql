create table if not exists public.security_audit_log (
  id bigint generated always as identity primary key,
  user_id uuid,
  action text not null,
  resource_id text,
  created_at timestamptz not null default now()
);

alter table public.security_audit_log enable row level security;
revoke all on public.security_audit_log from anon, authenticated;

create or replace function public.log_security_event()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  insert into public.security_audit_log (user_id, action, resource_id)
  values (
    coalesce(auth.uid(), new.user_id),
    tg_table_name || '_created',
    case
      when tg_table_name = 'bookings' then new.booking_id
      else new.id::text
    end
  );
  return new;
end;
$$;

revoke all on function public.log_security_event() from public, anon, authenticated;

drop trigger if exists security_audit_booking_created on public.bookings;
create trigger security_audit_booking_created
  after insert on public.bookings
  for each row execute function public.log_security_event();

drop trigger if exists security_audit_review_created on public.reviews;
create trigger security_audit_review_created
  after insert on public.reviews
  for each row execute function public.log_security_event();

create or replace function public.verify_booking_pass(p_booking_id text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select pass_data
  from public.booking_passes
  where p_booking_id ~ '^CH-2026-[A-F0-9]{12}$'
    and booking_id = p_booking_id;
$$;
