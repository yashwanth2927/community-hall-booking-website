create table if not exists public.bookings (
  booking_id text primary key check (booking_id ~ '^CH-2026-[A-F0-9]{12}$'),
  user_id uuid not null references auth.users (id) on delete cascade,
  hall_id text not null check (hall_id in ('banyan', 'lotus', 'neem', 'teak')),
  event_date date not null,
  session text not null check (session in ('morning', 'evening', 'fullday')),
  guest_count integer not null check (guest_count between 1 and 600),
  total_inr integer not null check (total_inr >= 0),
  booking_data jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.hall_booking_slots (
  hall_id text not null check (hall_id in ('banyan', 'lotus', 'neem', 'teak')),
  event_date date not null,
  session text not null check (session in ('morning', 'evening')),
  booking_id text references public.bookings (booking_id) on delete cascade,
  primary key (hall_id, event_date, session)
);

create table if not exists public.booking_passes (
  booking_id text primary key references public.bookings (booking_id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  pass_data jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  stars integer not null check (stars between 1 and 5),
  quote text not null check (char_length(quote) between 1 and 2000),
  author text not null check (char_length(author) between 1 and 120),
  meta text not null check (char_length(meta) <= 200),
  created_at timestamptz not null default now()
);

alter table public.bookings enable row level security;
alter table public.hall_booking_slots enable row level security;
alter table public.booking_passes enable row level security;
alter table public.reviews enable row level security;

drop policy if exists "Users can read their bookings" on public.bookings;
create policy "Users can read their bookings"
  on public.bookings for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Anyone can read reserved hall slots" on public.hall_booking_slots;
create policy "Anyone can read reserved hall slots"
  on public.hall_booking_slots for select to anon, authenticated
  using (true);

drop policy if exists "Users can read their passes" on public.booking_passes;
create policy "Users can read their passes"
  on public.booking_passes for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Anyone can read reviews" on public.reviews;
create policy "Anyone can read reviews"
  on public.reviews for select to anon, authenticated
  using (true);

drop policy if exists "Signed-in users can create their own reviews" on public.reviews;
create policy "Signed-in users can create their own reviews"
  on public.reviews for insert to authenticated
  with check (auth.uid() = user_id);

insert into public.hall_booking_slots (hall_id, event_date, session)
select reserved.hall_id, date '2026-12-01' + reserved.day_offset, reserved.session
from (values
  ('banyan', 4, 'morning'), ('banyan', 4, 'evening'),
  ('banyan', 5, 'morning'), ('banyan', 5, 'evening'),
  ('banyan', 9, 'morning'), ('banyan', 9, 'evening'),
  ('banyan', 11, 'morning'), ('banyan', 11, 'evening'),
  ('banyan', 13, 'evening'),
  ('banyan', 18, 'morning'), ('banyan', 18, 'evening'),
  ('banyan', 19, 'morning'), ('banyan', 19, 'evening'),
  ('banyan', 24, 'morning'), ('banyan', 24, 'evening'),
  ('banyan', 25, 'morning'), ('banyan', 25, 'evening'),
  ('banyan', 30, 'morning'), ('banyan', 30, 'evening'),
  ('lotus', 4, 'morning'), ('lotus', 4, 'evening'),
  ('lotus', 10, 'morning'), ('lotus', 10, 'evening'),
  ('lotus', 11, 'morning'), ('lotus', 11, 'evening'),
  ('lotus', 20, 'evening'),
  ('lotus', 24, 'morning'), ('lotus', 24, 'evening'),
  ('lotus', 29, 'morning'), ('lotus', 29, 'evening'),
  ('neem', 5, 'morning'), ('neem', 5, 'evening'),
  ('neem', 12, 'morning'), ('neem', 12, 'evening'),
  ('neem', 19, 'morning'), ('neem', 19, 'evening'),
  ('neem', 24, 'morning'), ('neem', 24, 'evening'),
  ('neem', 30, 'morning'), ('neem', 30, 'evening'),
  ('teak', 4, 'morning'), ('teak', 4, 'evening'),
  ('teak', 11, 'morning'), ('teak', 11, 'evening'),
  ('teak', 17, 'morning'),
  ('teak', 24, 'morning'), ('teak', 24, 'evening')
) as reserved(hall_id, day_offset, session)
on conflict (hall_id, event_date, session) do nothing;

create or replace function public.confirm_booking(
  p_booking_id text,
  p_hall_id text,
  p_event_date date,
  p_session text,
  p_guest_count integer,
  p_total_inr integer,
  p_booking_data jsonb,
  p_pass_data jsonb
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_user_id uuid := auth.uid();
  v_reserved_sessions text[];
  v_booking_data jsonb;
begin
  if v_user_id is null then
    raise exception 'Sign in before confirming a booking.';
  end if;
  if p_booking_id !~ '^CH-2026-[A-F0-9]{12}$'
     or p_hall_id not in ('banyan', 'lotus', 'neem', 'teak')
     or p_session not in ('morning', 'evening', 'fullday')
     or p_event_date < current_date
     or p_event_date not between date '2026-12-01' and date '2026-12-31'
     or p_guest_count not between 1 and 600
     or p_total_inr < 0
     or p_total_inr > 100000000
     or char_length(p_booking_data::text) > 32768
     or char_length(p_pass_data::text) > 16384
     or p_booking_data is null
     or p_pass_data is null
     or p_pass_data->>'bookingId' is distinct from p_booking_id then
    raise exception 'Invalid booking details.';
  end if;

  v_booking_data := p_booking_data
    - 'organizerEmail'
    - 'organizerAddress'
    - 'specialRequests';

  v_reserved_sessions := case
    when p_session = 'fullday' then array['morning', 'evening']
    else array[p_session]
  end;

  perform pg_advisory_xact_lock(
    hashtextextended(p_hall_id || ':' || p_event_date::text, 0)
  );

  if exists (
    select 1
    from public.hall_booking_slots
    where hall_id = p_hall_id
      and event_date = p_event_date
      and session = any(v_reserved_sessions)
  ) then
    raise exception 'That hall and time slot has just been reserved. Please choose another.';
  end if;

  insert into public.bookings (
    booking_id, user_id, hall_id, event_date, session, guest_count, total_inr, booking_data
  ) values (
    p_booking_id, v_user_id, p_hall_id, p_event_date, p_session, p_guest_count, p_total_inr, v_booking_data
  );

  insert into public.hall_booking_slots (hall_id, event_date, session, booking_id)
  select p_hall_id, p_event_date, reserved_session, p_booking_id
  from unnest(v_reserved_sessions) as sessions(reserved_session);

  insert into public.booking_passes (booking_id, user_id, pass_data)
  values (p_booking_id, v_user_id, p_pass_data);
end;
$$;

revoke all on function public.confirm_booking(text, text, date, text, integer, integer, jsonb, jsonb) from public, anon;
grant execute on function public.confirm_booking(text, text, date, text, integer, integer, jsonb, jsonb) to authenticated;

create or replace function public.verify_booking_pass(p_booking_id text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select pass_data
  from public.booking_passes
  where booking_id = upper(trim(p_booking_id))
    and booking_id ~ '^CH-2026-[A-F0-9]{12}$';
$$;

revoke all on function public.verify_booking_pass(text) from public;
grant execute on function public.verify_booking_pass(text) to anon, authenticated;

grant select on public.hall_booking_slots to anon, authenticated;
grant select on public.reviews to anon, authenticated;
grant insert on public.reviews to authenticated;
grant select on public.bookings, public.booking_passes to authenticated;
