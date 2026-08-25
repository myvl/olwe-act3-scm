-- =============================================================
-- Plan Búho — esquema de base de datos (PostgreSQL / Supabase)
-- Ejecutar en: Supabase Dashboard → SQL Editor → New query
-- =============================================================

-- -------------------------------------------------------------
-- 1. Perfiles
--    Extiende auth.users con los datos académicos del estudiante.
-- -------------------------------------------------------------
create table if not exists public.perfiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  correo        text not null unique,
  expediente    text not null,
  nombre        text not null,
  carrera       text not null,
  semestre      int  not null check (semestre between 1 and 15),
  foraneo       bool not null default false,
  ciudad_origen text,
  avatar        text not null default '🦉',
  intereses     text[] not null default '{}',
  bio           text not null default '',
  creado_en     timestamptz not null default now()
);

-- -------------------------------------------------------------
-- 2. Planes
-- -------------------------------------------------------------
create type categoria_plan as enum (
  'Académico', 'Deportivo', 'Cultural', 'Social', 'Voluntariado', 'Gaming'
);

create table if not exists public.planes (
  id             uuid primary key default gen_random_uuid(),
  titulo         text not null check (char_length(titulo) between 5 and 80),
  descripcion    text not null check (char_length(descripcion) <= 500),
  categoria      categoria_plan not null,
  anfitrion_id   uuid not null references public.perfiles (id) on delete cascade,
  inicio         timestamptz not null,
  duracion_min   int not null default 120 check (duracion_min > 0),
  lugar_nombre   text not null,
  lat            double precision not null,
  lng            double precision not null,
  cupo_max       int not null check (cupo_max between 2 and 500),
  -- Requisitos de asistencia: { semestreMin, carreras[], soloForaneos }
  requisitos     jsonb not null default '{}'::jsonb,
  creado_en      timestamptz not null default now()
);

create index if not exists planes_inicio_idx on public.planes (inicio);
create index if not exists planes_categoria_idx on public.planes (categoria);

-- -------------------------------------------------------------
-- 3. Asistencias (relación N:M entre perfiles y planes)
-- -------------------------------------------------------------
create table if not exists public.asistencias (
  plan_id   uuid not null references public.planes (id) on delete cascade,
  perfil_id uuid not null references public.perfiles (id) on delete cascade,
  creado_en timestamptz not null default now(),
  primary key (plan_id, perfil_id)
);

-- -------------------------------------------------------------
-- 4. Mensajes del chat interno
-- -------------------------------------------------------------
create table if not exists public.mensajes (
  id        uuid primary key default gen_random_uuid(),
  plan_id   uuid not null references public.planes (id) on delete cascade,
  perfil_id uuid not null references public.perfiles (id) on delete cascade,
  texto     text not null check (char_length(texto) between 1 and 1000),
  creado_en timestamptz not null default now()
);

create index if not exists mensajes_plan_idx on public.mensajes (plan_id, creado_en);

-- Habilita Realtime para el chat (Supabase Realtime escucha esta publicación).
alter publication supabase_realtime add table public.mensajes;

-- =============================================================
-- 5. Reglas de negocio en la base
-- =============================================================

-- 5.1 Solo se aceptan correos institucionales.
create or replace function public.validar_dominio()
returns trigger
language plpgsql
as $$
begin
  if new.correo not like '%@unison.mx' then
    raise exception 'Solo se permiten correos institucionales @unison.mx';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_validar_dominio on public.perfiles;
create trigger trg_validar_dominio
  before insert or update on public.perfiles
  for each row execute function public.validar_dominio();

-- 5.2 El cupo máximo no se puede exceder.
create or replace function public.validar_cupo()
returns trigger
language plpgsql
as $$
declare
  ocupado int;
  maximo  int;
begin
  select count(*) into ocupado from public.asistencias where plan_id = new.plan_id;
  select cupo_max into maximo from public.planes where id = new.plan_id;

  if ocupado >= maximo then
    raise exception 'El plan ya alcanzó su cupo máximo';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_validar_cupo on public.asistencias;
create trigger trg_validar_cupo
  before insert on public.asistencias
  for each row execute function public.validar_cupo();

-- 5.3 El anfitrión se inscribe solo al crear el plan.
create or replace function public.inscribir_anfitrion()
returns trigger
language plpgsql
as $$
begin
  insert into public.asistencias (plan_id, perfil_id)
  values (new.id, new.anfitrion_id)
  on conflict do nothing;
  return new;
end;
$$;

drop trigger if exists trg_inscribir_anfitrion on public.planes;
create trigger trg_inscribir_anfitrion
  after insert on public.planes
  for each row execute function public.inscribir_anfitrion();

-- =============================================================
-- 6. Row Level Security — el ecosistema cerrado vive aquí
-- =============================================================
alter table public.perfiles    enable row level security;
alter table public.planes      enable row level security;
alter table public.asistencias enable row level security;
alter table public.mensajes    enable row level security;

-- Perfiles: todo estudiante autenticado ve los perfiles; solo editas el tuyo.
create policy "perfiles visibles para estudiantes"
  on public.perfiles for select
  using (auth.role() = 'authenticated');

create policy "solo edito mi perfil"
  on public.perfiles for update
  using (auth.uid() = id);

create policy "solo creo mi perfil"
  on public.perfiles for insert
  with check (auth.uid() = id);

-- Planes: visibles para toda la comunidad; solo el anfitrión los modifica.
create policy "planes visibles para estudiantes"
  on public.planes for select
  using (auth.role() = 'authenticated');

create policy "cualquiera publica su plan"
  on public.planes for insert
  with check (auth.uid() = anfitrion_id);

create policy "solo el anfitrion edita"
  on public.planes for update
  using (auth.uid() = anfitrion_id);

create policy "solo el anfitrion borra"
  on public.planes for delete
  using (auth.uid() = anfitrion_id);

-- Asistencias: cada quien administra la suya.
create policy "asistencias visibles"
  on public.asistencias for select
  using (auth.role() = 'authenticated');

create policy "me uno yo mismo"
  on public.asistencias for insert
  with check (auth.uid() = perfil_id);

create policy "cancelo mi asistencia"
  on public.asistencias for delete
  using (auth.uid() = perfil_id);

-- Mensajes: el chat es privado, solo lo leen y escriben los asistentes.
create policy "chat solo para asistentes"
  on public.mensajes for select
  using (
    exists (
      select 1 from public.asistencias a
      where a.plan_id = mensajes.plan_id and a.perfil_id = auth.uid()
    )
  );

create policy "escribo si asisto"
  on public.mensajes for insert
  with check (
    auth.uid() = perfil_id
    and exists (
      select 1 from public.asistencias a
      where a.plan_id = mensajes.plan_id and a.perfil_id = auth.uid()
    )
  );

-- =============================================================
-- 7. Vista de apoyo: planes con su ocupación actual
-- =============================================================
create or replace view public.planes_con_cupo as
select
  p.*,
  (select count(*) from public.asistencias a where a.plan_id = p.id) as ocupado,
  p.cupo_max - (select count(*) from public.asistencias a where a.plan_id = p.id) as disponibles
from public.planes p;
