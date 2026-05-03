-- Garden app schema
-- Apply with: psql or paste into Supabase SQL editor.
-- Idempotent where possible (uses IF NOT EXISTS).

-- ─── extensions ─────────────────────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ─── profiles ──────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  user_id uuid primary key references auth.users on delete cascade,
  zip text,
  hardiness_zone text,            -- e.g. "7b"
  last_frost_date date,           -- average, derived from zone
  display_name text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles: read own" on public.profiles;
create policy "profiles: read own"
  on public.profiles for select
  using (auth.uid() = user_id);

drop policy if exists "profiles: update own" on public.profiles;
create policy "profiles: update own"
  on public.profiles for update
  using (auth.uid() = user_id);

drop policy if exists "profiles: insert own" on public.profiles;
create policy "profiles: insert own"
  on public.profiles for insert
  with check (auth.uid() = user_id);

-- create a profile row whenever a user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (user_id) values (new.id);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ─── plants (catalog) ──────────────────────────────────────────────────────
create table if not exists public.plants (
  id uuid primary key default uuid_generate_v4(),
  permapeople_id text unique,
  common_name text not null,
  scientific_name text,
  category text not null check (category in ('vegetable','herb','flower','fruit')),
  sun text not null check (sun in ('full','partial','shade')),
  water text not null check (water in ('low','medium','high')),
  spacing_inches int not null default 12,
  days_to_harvest int,
  zones text[] not null default '{}',
  sow_indoor_weeks_before_frost int,
  sow_outdoor_weeks_after_frost int,
  image_url text,
  companion_plant_ids uuid[] not null default '{}',  -- v2
  antagonist_plant_ids uuid[] not null default '{}', -- v2
  created_at timestamptz not null default now()
);

create index if not exists plants_zones_idx on public.plants using gin (zones);
create index if not exists plants_category_idx on public.plants (category);
create index if not exists plants_common_name_idx on public.plants (common_name);

alter table public.plants enable row level security;

drop policy if exists "plants: read all" on public.plants;
create policy "plants: read all"
  on public.plants for select
  using (true);
-- writes restricted to service role (no policy needed; RLS denies by default)

-- ─── gardens ───────────────────────────────────────────────────────────────
create table if not exists public.gardens (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create index if not exists gardens_user_idx on public.gardens (user_id);

alter table public.gardens enable row level security;

drop policy if exists "gardens: own" on public.gardens;
create policy "gardens: own"
  on public.gardens for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ─── beds ──────────────────────────────────────────────────────────────────
create table if not exists public.beds (
  id uuid primary key default uuid_generate_v4(),
  garden_id uuid not null references public.gardens(id) on delete cascade,
  name text not null,
  width_inches int not null check (width_inches > 0 and width_inches <= 600),
  height_inches int not null check (height_inches > 0 and height_inches <= 600),
  position int not null default 0
);

create index if not exists beds_garden_idx on public.beds (garden_id);

alter table public.beds enable row level security;

drop policy if exists "beds: via garden" on public.beds;
create policy "beds: via garden"
  on public.beds for all
  using (
    exists (
      select 1 from public.gardens g
      where g.id = beds.garden_id and g.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.gardens g
      where g.id = beds.garden_id and g.user_id = auth.uid()
    )
  );

-- ─── bed_plants ────────────────────────────────────────────────────────────
create table if not exists public.bed_plants (
  id uuid primary key default uuid_generate_v4(),
  bed_id uuid not null references public.beds(id) on delete cascade,
  plant_id uuid not null references public.plants(id),
  x_inches int not null,
  y_inches int not null,
  planted_date date,
  notes text
);

create index if not exists bed_plants_bed_idx on public.bed_plants (bed_id);

alter table public.bed_plants enable row level security;

drop policy if exists "bed_plants: via bed" on public.bed_plants;
create policy "bed_plants: via bed"
  on public.bed_plants for all
  using (
    exists (
      select 1 from public.beds b
      join public.gardens g on g.id = b.garden_id
      where b.id = bed_plants.bed_id and g.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.beds b
      join public.gardens g on g.id = b.garden_id
      where b.id = bed_plants.bed_id and g.user_id = auth.uid()
    )
  );
