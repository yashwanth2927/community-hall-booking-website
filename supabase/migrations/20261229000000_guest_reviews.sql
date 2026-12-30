alter table public.reviews
  alter column user_id drop not null;

drop policy if exists "Signed-in users can create their own reviews" on public.reviews;
create policy "Visitors can submit reviews"
  on public.reviews for insert to anon, authenticated
  with check (
    (auth.uid() is null and user_id is null)
    or (auth.uid() is not null and auth.uid() = user_id)
  );

grant insert on public.reviews to anon;
