-- IGL AIM LAB · HI-SCORE board for vedantmazumdar.com
-- Run this once in the Supabase SQL editor, then set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
-- (Project Settings → API) in Vercel and redeploy. Until then the site uses its localStorage board.

create table if not exists public.aim_scores (
  id          bigint generated always as identity primary key,
  initials    text        not null check (initials ~ '^[A-Z0-9]{3}$'),
  score       integer     not null check (score between 0 and 99),
  accuracy    integer     not null check (accuracy between 0 and 100),
  created_at  timestamptz not null default now()
);

create index if not exists aim_scores_rank_idx on public.aim_scores (score desc, accuracy desc, created_at asc);

-- Row Level Security: anyone may read the board and post a score; nobody can edit or delete through the API.
alter table public.aim_scores enable row level security;

drop policy if exists "aim_scores public read" on public.aim_scores;
create policy "aim_scores public read" on public.aim_scores
  for select to anon, authenticated using (true);

drop policy if exists "aim_scores public insert" on public.aim_scores;
create policy "aim_scores public insert" on public.aim_scores
  for insert to anon, authenticated
  with check (initials ~ '^[A-Z0-9]{3}$' and score between 0 and 99 and accuracy between 0 and 100);

grant select, insert on public.aim_scores to anon, authenticated;

-- Baseline scores (same as the offline board).
insert into public.aim_scores (initials, score, accuracy, created_at)
select * from (values ('VED', 28, 93, now()), ('IGL', 24, 89, now()), ('MU1', 21, 85, now())) as v(initials, score, accuracy, created_at)
where not exists (select 1 from public.aim_scores);
