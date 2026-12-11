-- Reseñas destacadas para la portada (visibles sin sesión: solo nombre, foto, estrellas y comentario).
create or replace function public.resenas_publicas()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from (
    select r.id, r.estrellas, r.comentario, r.creado_en,
           a.nombre as autor, a.foto_url as autor_foto, d.nombre as para
    from public.resenas r
    join public.perfiles a on a.id = r.autor_id
    join public.perfiles d on d.id = r.destinatario_id
    where r.estrellas >= 4 and r.comentario is not null and char_length(r.comentario) >= 20
    order by r.estrellas desc, r.creado_en desc
    limit 10
  ) x;
$$;
grant execute on function public.resenas_publicas() to anon, authenticated;
