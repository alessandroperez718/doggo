-- Los paseadores destacados necesitan al menos 3 reseñas como paseador.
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
        where v.resenas_paseador >= 3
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
