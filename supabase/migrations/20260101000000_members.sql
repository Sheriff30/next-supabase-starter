-- The members example: a list that belongs to the person who made it.
create table public.members (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) <= 254 and email like '%_@_%._%'),
  role text not null default 'member' check (role in ('admin', 'member')),
  joined_at timestamptz not null default now()
);
create unique index members_owner_email_idx on public.members (owner_id, lower(email));

-- Row Level Security is on for every table, from the migration that creates it. Without a policy nobody gets in.
alter table public.members enable row level security;
revoke all on public.members from anon, authenticated;
grant select, insert (name, email, role), delete on public.members to authenticated;
create policy "People see their own members" on public.members for select to authenticated using (owner_id = (select auth.uid()));
create policy "People add to their own list" on public.members for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "People remove from their own list" on public.members for delete to authenticated using (owner_id = (select auth.uid()));
