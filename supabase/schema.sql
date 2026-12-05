-- Plan de entrenamiento — esquema de Supabase
-- Cada fila pertenece a un usuario (user_id) y solo él puede verla o cambiarla (RLS).

create extension if not exists pgcrypto;

-- Sesiones de gimnasio
create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  session_date date not null,
  session_type text not null,            -- torsoA | torsoB | piernasA | piernasB | otra
  cycle int,
  week int,
  started_at timestamptz,
  ended_at timestamptz,
  rpe numeric,                           -- esfuerzo global 0-10
  energy int,                            -- energía antes de entrenar 0-10
  sleep_hours numeric,
  notes text,
  created_at timestamptz not null default now()
);

-- Series
create table if not exists public.sets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  session_id uuid not null references public.sessions(id) on delete cascade,
  exercise_id text not null,
  set_number int not null,
  is_warmup boolean not null default false,
  load numeric,
  unit text,
  reps int,
  seconds int,
  distance_m numeric,
  height_cm numeric,
  rir numeric,
  rest_seconds int,
  pain int,                              -- dolor 0-10
  notes text,
  created_at timestamptz not null default now()
);

-- Pichangas y otros deportes
create table if not exists public.sport_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  log_date date not null,
  sport text not null,                   -- Pichanga familiar | Pichanga con suegro | Básquet | Vóley | Otro
  start_time text,
  minutes_total int,
  minutes_active int,
  rpe numeric,
  knees int,
  back int,
  efforts text,
  next_day text,
  notes text,
  created_at timestamptz not null default now()
);

-- Peso y medidas
create table if not exists public.body_metrics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  measured_at timestamptz not null default now(),
  weight_kg numeric,
  waist_cm numeric,
  fasted boolean,
  body_fat_pct numeric,
  notes text,
  created_at timestamptz not null default now()
);

-- Notas personales por ejercicio (p. ej. "máquina 61, agarres internos")
create table if not exists public.exercise_notes (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  exercise_id text not null,
  note text,
  updated_at timestamptz not null default now(),
  primary key (user_id, exercise_id)
);

-- Fotos / videos de cómo se hace cada ejercicio
create table if not exists public.exercise_media (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  exercise_id text not null,
  path text not null,
  mime text,
  caption text,
  created_at timestamptz not null default now()
);

-- Ajustes por semana (día de pichanga con el suegro)
create table if not exists public.week_settings (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  week_start date not null,
  suegro_day text not null default 'none', -- none | wed | fri
  primary key (user_id, week_start)
);

create index if not exists sets_user_ex_idx on public.sets (user_id, exercise_id, created_at desc);
create index if not exists sets_session_idx on public.sets (session_id);
create index if not exists sessions_user_date_idx on public.sessions (user_id, session_date desc);
create index if not exists sport_user_date_idx on public.sport_logs (user_id, log_date desc);
create index if not exists metrics_user_date_idx on public.body_metrics (user_id, measured_at desc);
create index if not exists media_user_ex_idx on public.exercise_media (user_id, exercise_id);

-- Seguridad: cada usuario solo ve y cambia lo suyo
do $$
declare t text;
begin
  foreach t in array array['sessions','sets','sport_logs','body_metrics','exercise_notes','exercise_media','week_settings'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "own rows" on public.%I', t);
    execute format('create policy "own rows" on public.%I for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id)', t);
  end loop;
end $$;

-- Almacenamiento privado para las fotos: carpeta = id del usuario
insert into storage.buckets (id, name, public)
values ('media', 'media', false)
on conflict (id) do nothing;

drop policy if exists "media own select" on storage.objects;
drop policy if exists "media own insert" on storage.objects;
drop policy if exists "media own update" on storage.objects;
drop policy if exists "media own delete" on storage.objects;

create policy "media own select" on storage.objects for select to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "media own insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "media own update" on storage.objects for update to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "media own delete" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);

-- Varias fotos por comida (la primera sigue en photo_path)
alter table public.meals add column if not exists photo_paths text[];
