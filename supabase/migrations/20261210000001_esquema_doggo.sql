-- Doggo: esquema base. RLS activo en todas las tablas.

create extension if not exists pgcrypto;

-- ============ TABLAS ============
create table public.perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text not null check (char_length(nombre) between 1 and 60),
  colonia text not null check (char_length(colonia) between 1 and 60),
  foto_url text,
  bio text check (char_length(bio) <= 280),
  creado_en timestamptz not null default now()
);

create table public.mascotas (
  id uuid primary key default gen_random_uuid(),
  dueno_id uuid not null references public.perfiles (id) on delete cascade,
  nombre text not null check (char_length(nombre) between 1 and 40),
  especie text not null default 'perro' check (especie in ('perro', 'gato', 'otro')),
  raza text,
  tamano text check (tamano in ('chico', 'mediano', 'grande')),
  edad_anios int check (edad_anios between 0 and 30),
  foto_url text,
  notas text check (char_length(notas) <= 500),
  creado_en timestamptz not null default now()
);
create index on public.mascotas (dueno_id);

create table public.solicitudes (
  id uuid primary key default gen_random_uuid(),
  dueno_id uuid not null references public.perfiles (id) on delete cascade,
  mascota_id uuid not null references public.mascotas (id) on delete cascade,
  tipo text not null default 'paseo' check (tipo in ('paseo', 'cuidado')),
  titulo text not null check (char_length(titulo) between 3 and 80),
  descripcion text check (char_length(descripcion) <= 600),
  fecha_hora timestamptz not null,
  duracion_min int not null check (duracion_min between 10 and 1440),
  colonia text not null,
  pago_mxn int not null check (pago_mxn between 0 and 5000),
  estado text not null default 'abierta' check (estado in ('abierta', 'asignada', 'completada', 'cancelada')),
  paseador_id uuid references public.perfiles (id) on delete set null,
  creado_en timestamptz not null default now(),
  check (paseador_id is distinct from dueno_id)
);
create index on public.solicitudes (estado, colonia);
create index on public.solicitudes (dueno_id);
create index on public.solicitudes (paseador_id);

create table public.postulaciones (
  id uuid primary key default gen_random_uuid(),
  solicitud_id uuid not null references public.solicitudes (id) on delete cascade,
  paseador_id uuid not null references public.perfiles (id) on delete cascade,
  mensaje text check (char_length(mensaje) <= 300),
  estado text not null default 'pendiente' check (estado in ('pendiente', 'aceptada', 'rechazada')),
  creado_en timestamptz not null default now(),
  unique (solicitud_id, paseador_id)
);
create index on public.postulaciones (paseador_id);

create table public.resenas (
  id uuid primary key default gen_random_uuid(),
  solicitud_id uuid not null references public.solicitudes (id) on delete cascade,
  autor_id uuid not null references public.perfiles (id) on delete cascade,
  destinatario_id uuid not null references public.perfiles (id) on delete cascade,
  estrellas int not null check (estrellas between 1 and 5),
  comentario text check (char_length(comentario) <= 400),
  creado_en timestamptz not null default now(),
  unique (solicitud_id, autor_id),
  check (autor_id <> destinatario_id)
);
create index on public.resenas (destinatario_id);

create table public.notificaciones (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.perfiles (id) on delete cascade,
  tipo text not null,
  mensaje text not null,
  solicitud_id uuid references public.solicitudes (id) on delete cascade,
  leida boolean not null default false,
  creado_en timestamptz not null default now()
);
create index on public.notificaciones (usuario_id, creado_en desc);

-- ============ RLS ============
alter table public.perfiles enable row level security;
alter table public.mascotas enable row level security;
alter table public.solicitudes enable row level security;
alter table public.postulaciones enable row level security;
alter table public.resenas enable row level security;
alter table public.notificaciones enable row level security;

-- perfiles: todos con sesión leen; cada quien edita lo suyo
create policy perfiles_select on public.perfiles for select to authenticated using (true);
create policy perfiles_insert on public.perfiles for insert to authenticated with check (id = (select auth.uid()));
create policy perfiles_update on public.perfiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- mascotas
create policy mascotas_select on public.mascotas for select to authenticated using (true);
create policy mascotas_insert on public.mascotas for insert to authenticated with check (dueno_id = (select auth.uid()));
create policy mascotas_update on public.mascotas for update to authenticated
  using (dueno_id = (select auth.uid())) with check (dueno_id = (select auth.uid()));
create policy mascotas_delete on public.mascotas for delete to authenticated using (dueno_id = (select auth.uid()));

-- solicitudes: lectura para todos con sesión; el dueño crea con su propia mascota.
-- Los cambios de estado (aceptar, completar, cancelar) solo ocurren vía funciones RPC.
create policy solicitudes_select on public.solicitudes for select to authenticated using (true);
create policy solicitudes_insert on public.solicitudes for insert to authenticated
  with check (
    dueno_id = (select auth.uid())
    and estado = 'abierta' and paseador_id is null
    and exists (select 1 from public.mascotas m where m.id = mascota_id and m.dueno_id = (select auth.uid()))
  );

-- postulaciones: las ve el paseador que se postuló y el dueño de la solicitud.
create policy postulaciones_select on public.postulaciones for select to authenticated
  using (
    paseador_id = (select auth.uid())
    or exists (select 1 from public.solicitudes s where s.id = solicitud_id and s.dueno_id = (select auth.uid()))
  );
create policy postulaciones_insert on public.postulaciones for insert to authenticated
  with check (
    paseador_id = (select auth.uid())
    and estado = 'pendiente'
    and exists (
      select 1 from public.solicitudes s
      where s.id = solicitud_id and s.estado = 'abierta' and s.dueno_id <> (select auth.uid())
    )
  );
create policy postulaciones_delete on public.postulaciones for delete to authenticated
  using (paseador_id = (select auth.uid()) and estado = 'pendiente');

-- reseñas: solo quienes participaron en una solicitud completada, hacia la otra parte
create policy resenas_select on public.resenas for select to authenticated using (true);
create policy resenas_insert on public.resenas for insert to authenticated
  with check (
    autor_id = (select auth.uid())
    and exists (
      select 1 from public.solicitudes s
      where s.id = solicitud_id
        and s.estado = 'completada'
        and s.paseador_id is not null
        and ((s.dueno_id = autor_id and s.paseador_id = destinatario_id)
          or (s.paseador_id = autor_id and s.dueno_id = destinatario_id))
    )
  );

-- notificaciones: solo las propias (se crean con triggers/RPC)
create policy notificaciones_select on public.notificaciones for select to authenticated using (usuario_id = (select auth.uid()));
create policy notificaciones_update on public.notificaciones for update to authenticated
  using (usuario_id = (select auth.uid())) with check (usuario_id = (select auth.uid()));

-- ============ PERFIL AUTOMÁTICO AL REGISTRARSE ============
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.perfiles (id, nombre, colonia, foto_url)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'nombre', ''), split_part(new.email, '@', 1)),
    coalesce(nullif(new.raw_user_meta_data ->> 'colonia', ''), 'Roma Norte'),
    nullif(new.raw_user_meta_data ->> 'foto_url', '')
  );
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============ AVISOS ============
create or replace function public.avisar_postulacion()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_dueno uuid;
  v_titulo text;
  v_nombre text;
begin
  select s.dueno_id, s.titulo into v_dueno, v_titulo from public.solicitudes s where s.id = new.solicitud_id;
  select p.nombre into v_nombre from public.perfiles p where p.id = new.paseador_id;
  insert into public.notificaciones (usuario_id, tipo, mensaje, solicitud_id)
  values (v_dueno, 'postulacion', v_nombre || ' se postuló a "' || v_titulo || '"', new.solicitud_id);
  return new;
end;
$$;
revoke execute on function public.avisar_postulacion() from public, anon, authenticated;

create trigger postulacion_avisa
  after insert on public.postulaciones
  for each row execute function public.avisar_postulacion();

-- ============ FUNCIONES ATÓMICAS (solo el dueño) ============
create or replace function public.aceptar_postulacion(p_postulacion uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_post public.postulaciones;
  v_sol public.solicitudes;
begin
  select * into v_post from public.postulaciones where id = p_postulacion;
  if not found then raise exception 'Postulación no encontrada'; end if;

  select * into v_sol from public.solicitudes where id = v_post.solicitud_id for update;
  if v_sol.dueno_id <> (select auth.uid()) then raise exception 'Solo el dueño puede aceptar'; end if;
  if v_sol.estado <> 'abierta' then raise exception 'La solicitud ya no está abierta'; end if;

  update public.postulaciones set estado = 'aceptada' where id = p_postulacion;
  update public.postulaciones set estado = 'rechazada'
    where solicitud_id = v_sol.id and id <> p_postulacion and estado = 'pendiente';
  update public.solicitudes set estado = 'asignada', paseador_id = v_post.paseador_id where id = v_sol.id;

  insert into public.notificaciones (usuario_id, tipo, mensaje, solicitud_id)
  values (v_post.paseador_id, 'aceptado', '¡Te aceptaron para "' || v_sol.titulo || '"!', v_sol.id);
end;
$$;

create or replace function public.completar_solicitud(p_solicitud uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_sol public.solicitudes;
begin
  select * into v_sol from public.solicitudes where id = p_solicitud for update;
  if not found then raise exception 'Solicitud no encontrada'; end if;
  if v_sol.dueno_id <> (select auth.uid()) then raise exception 'Solo el dueño puede completar'; end if;
  if v_sol.estado <> 'asignada' then raise exception 'La solicitud debe estar asignada'; end if;

  update public.solicitudes set estado = 'completada' where id = p_solicitud;
  insert into public.notificaciones (usuario_id, tipo, mensaje, solicitud_id)
  values (v_sol.paseador_id, 'completada', 'Paseo completado: "' || v_sol.titulo || '". ¡Déjale una reseña!', v_sol.id);
end;
$$;

create or replace function public.cancelar_solicitud(p_solicitud uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_sol public.solicitudes;
begin
  select * into v_sol from public.solicitudes where id = p_solicitud for update;
  if not found then raise exception 'Solicitud no encontrada'; end if;
  if v_sol.dueno_id <> (select auth.uid()) then raise exception 'Solo el dueño puede cancelar'; end if;
  if v_sol.estado not in ('abierta', 'asignada') then raise exception 'No se puede cancelar'; end if;

  update public.solicitudes set estado = 'cancelada' where id = p_solicitud;
  update public.postulaciones set estado = 'rechazada' where solicitud_id = p_solicitud and estado = 'pendiente';
  if v_sol.paseador_id is not null then
    insert into public.notificaciones (usuario_id, tipo, mensaje, solicitud_id)
    values (v_sol.paseador_id, 'cancelada', 'Se canceló "' || v_sol.titulo || '"', v_sol.id);
  end if;
end;
$$;

revoke execute on function public.aceptar_postulacion(uuid), public.completar_solicitud(uuid), public.cancelar_solicitud(uuid) from public, anon;
grant execute on function public.aceptar_postulacion(uuid), public.completar_solicitud(uuid), public.cancelar_solicitud(uuid) to authenticated;

-- ============ VISTA DE CALIFICACIONES ============
create view public.perfiles_con_rating
with (security_invoker = true) as
select
  p.id, p.nombre, p.colonia, p.foto_url, p.bio, p.creado_en,
  coalesce(round(avg(r.estrellas) filter (where true), 2), 0) as promedio,
  count(r.id) as total_resenas,
  coalesce(round(avg(r.estrellas) filter (where r.destinatario_id = s.paseador_id), 2), 0) as promedio_paseador,
  count(r.id) filter (where r.destinatario_id = s.paseador_id) as resenas_paseador,
  coalesce(round(avg(r.estrellas) filter (where r.destinatario_id = s.dueno_id), 2), 0) as promedio_dueno,
  count(r.id) filter (where r.destinatario_id = s.dueno_id) as resenas_dueno,
  (select count(*) from public.solicitudes x where x.paseador_id = p.id and x.estado = 'completada') as paseos_completados,
  (select count(*) from public.solicitudes x where x.dueno_id = p.id and x.estado = 'completada') as paseos_como_dueno
from public.perfiles p
left join public.resenas r on r.destinatario_id = p.id
left join public.solicitudes s on s.id = r.solicitud_id
group by p.id;

grant select on public.perfiles_con_rating to authenticated;

-- ============ DATOS PÚBLICOS PARA LA PORTADA (sin sesión, sin datos sensibles) ============
create or replace function public.home_publico()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'paseos', (select count(*) from public.solicitudes where estado = 'completada'),
    'vecinos', (select count(*) from public.perfiles),
    'mascotas', (select count(*) from public.mascotas),
    'perro_del_dia', (
      select to_jsonb(x) from (
        select m.id, m.nombre, m.raza, m.foto_url, m.notas, p.colonia
        from public.mascotas m join public.perfiles p on p.id = m.dueno_id
        where m.especie = 'perro' and m.foto_url is not null
        order by md5(m.id::text || current_date::text) limit 1
      ) x
    ),
    'destacados', coalesce((
      select jsonb_agg(to_jsonb(d)) from (
        select v.id, v.nombre, v.colonia, v.foto_url, v.promedio_paseador as promedio,
               v.resenas_paseador as total_resenas, v.paseos_completados
        from (
          select p.id, p.nombre, p.colonia, p.foto_url,
            coalesce(round(avg(r.estrellas), 2), 0) as promedio_paseador,
            count(r.id) as resenas_paseador,
            (select count(*) from public.solicitudes x where x.paseador_id = p.id and x.estado = 'completada') as paseos_completados
          from public.perfiles p
          left join public.solicitudes s on s.paseador_id = p.id and s.estado = 'completada'
          left join public.resenas r on r.solicitud_id = s.id and r.destinatario_id = p.id
          group by p.id
        ) v
        where v.resenas_paseador > 0
        order by v.promedio_paseador desc, v.paseos_completados desc limit 8
      ) d
    ), '[]'::jsonb),
    'recientes', coalesce((
      select jsonb_agg(to_jsonb(q)) from (
        select s.id, s.titulo, s.tipo, s.colonia, s.fecha_hora, s.duracion_min, s.pago_mxn,
               m.nombre as mascota, m.foto_url as mascota_foto
        from public.solicitudes s join public.mascotas m on m.id = s.mascota_id
        where s.estado = 'abierta'
        order by s.creado_en desc limit 6
      ) q
    ), '[]'::jsonb)
  );
$$;
grant execute on function public.home_publico() to anon, authenticated;

-- ============ STORAGE ============
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy fotos_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy fotos_update on storage.objects for update to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy fotos_delete on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- ============ REALTIME ============
alter publication supabase_realtime add table public.solicitudes, public.notificaciones;
