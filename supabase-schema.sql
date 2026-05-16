-- Run this in your Supabase SQL editor (Dashboard → SQL Editor → New query)

-- 1. Photos metadata table
create table if not exists public.photos (
  id           uuid primary key default gen_random_uuid(),
  storage_path text    not null,  -- e.g. "2024/06/IMG_1234.jpg"
  month        integer not null check (month between 1 and 12),
  year         integer not null check (year >= 2000),
  caption      text,
  note         text,
  taken_at     timestamptz,
  location     text,
  is_favorite  boolean not null default false,
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now()
);

-- 2. Enable RLS (table is public read; only service role can write)
alter table public.photos enable row level security;

create policy "Anyone can read photos"
  on public.photos for select
  using (true);

-- 3. Storage bucket (run via SQL — bucket must also be created in Storage UI)
-- In Supabase Dashboard → Storage → New bucket → name: "photos", Public: ON
-- Then add this storage policy:
-- Bucket: photos | Operation: SELECT | Policy: true (public read)

-- 4. Handy index for querying by month/year
create index if not exists photos_year_month_idx on public.photos (year, month, sort_order);
