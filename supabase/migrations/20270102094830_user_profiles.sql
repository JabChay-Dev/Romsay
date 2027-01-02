create table public.user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  preferred_name varchar(80),
  pronouns varchar(40),
  gender varchar(80),
  birth_date date check (birth_date between date '0001-01-01' and current_date + 1),
  city varchar(100),
  country varchar(100),
  preferred_language varchar(80),
  bio varchar(500)
);

alter table public.user_profiles enable row level security;
revoke all on public.user_profiles from public, anon, authenticated;
grant select, insert, update on public.user_profiles to authenticated;

create policy "Manage own profile" on public.user_profiles
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
