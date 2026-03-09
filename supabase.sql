create table if not exists public.player_saves (
  user_id uuid primary key references auth.users(id) on delete cascade,
  progress jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.player_saves enable row level security;

create policy "Users can read own save"
  on public.player_saves
  for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert own save"
  on public.player_saves
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update own save"
  on public.player_saves
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
