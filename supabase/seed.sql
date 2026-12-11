-- Datos de ejemplo de Doggo. Contraseña de todas las cuentas: Doggo2026!
-- Idempotente: si ya existe sofia@doggo.mx no hace nada.
do $seed$
declare
  r record;
  v_id uuid;
begin
  if exists (select 1 from auth.users where email = 'sofia@doggo.mx') then return; end if;

  create temp table _u (email text, nombre text, colonia text, bio text, avatar int, id uuid default gen_random_uuid()) on commit drop;
  insert into _u (email, nombre, colonia, bio, avatar) values
    ('sofia@doggo.mx',    'Sofía Ramírez',    'Roma Norte', 'Diseñadora, mamá de Rocky y Luna. Amo los domingos en el Parque México.', 47),
    ('diego@doggo.mx',    'Diego Hernández',  'Condesa',    'Trabajo desde casa y mis perros siempre quieren salir. ¡Ayuda!', 12),
    ('valeria@doggo.mx',  'Valeria Torres',   'Coyoacán',   'Veterinaria en formación. Paseo con paciencia, croquetas en la bolsa y mucho cariño.', 45),
    ('mateo@doggo.mx',    'Mateo García',     'Narvarte',   'Corredor de fin de semana. Mejor si tu perro tiene energía de sobra.', 33),
    ('camila@doggo.mx',   'Camila Ortiz',     'Del Valle',  'Estudiante de biología. Los perros grandes y los gatos son mi debilidad.', 49),
    ('andres@doggo.mx',   'Andrés Morales',   'Polanco',    'Viajo seguido y busco gente de confianza para mis dos perros.', 15),
    ('regina@doggo.mx',   'Regina Castillo',  'Juárez',     'Chihuahua y samoyedo conviven en mi depa. Sí, es un caos hermoso.', 44),
    ('emiliano@doggo.mx', 'Emiliano Vega',    'Escandón',   'Vecino nuevo, dueño de un pug muy dramático.', 59);

  for r in select * from _u loop
    insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new, email_change)
    values ('00000000-0000-0000-0000-000000000000', r.id, 'authenticated', 'authenticated', r.email,
      crypt('Doggo2026!', gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}', jsonb_build_object('nombre', r.nombre, 'colonia', r.colonia),
      now(), now(), '', '', '', '');
    insert into auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), r.id, r.id::text, 'email', jsonb_build_object('sub', r.id::text, 'email', r.email, 'email_verified', true), now(), now(), now());
    update public.perfiles set bio = r.bio, foto_url = 'https://i.pravatar.cc/300?img=' || r.avatar where id = r.id;
  end loop;

  insert into public.mascotas (dueno_id, nombre, especie, raza, tamano, edad_anios, foto_url, notas)
  select u.id, m.nombre, 'perro', m.raza, m.tamano, m.edad, m.foto, m.notas
  from (values
    ('sofia@doggo.mx','Rocky','Labrador','grande',4,'https://images.dog.ceo/breeds/labrador/n02099712_4160.jpg','Muy amigable, jala un poco la correa. Ama el agua y las pelotas.'),
    ('sofia@doggo.mx','Luna','Golden Retriever','grande',2,'https://images.dog.ceo/breeds/retriever-golden/n02099601_3738.jpg','Dulce y juguetona. Saluda a todos, hay que vigilar que no se robe snacks.'),
    ('diego@doggo.mx','Toby','Beagle','mediano',5,'https://images.dog.ceo/breeds/beagle/n02088364_10947.jpg','Sigue cualquier olor. Siempre con arnés, nunca suelto.'),
    ('diego@doggo.mx','Pelusa','Caniche miniatura','chico',7,'https://images.dog.ceo/breeds/poodle-miniature/n02113712_438.jpg','Un poco miedosa con las motos. Paseos tranquilos.'),
    ('valeria@doggo.mx','Canela','Corgi','mediano',3,'https://images.dog.ceo/breeds/corgi-cardigan/n02113186_982.jpg','Cabezota pero cariñosa. Cuidado con el calor.'),
    ('mateo@doggo.mx','Thor','Husky siberiano','grande',3,'https://images.dog.ceo/breeds/husky/n02110185_9975.jpg','Energía infinita. Necesita carrera, no paseo.'),
    ('mateo@doggo.mx','Frida','Salchicha','chico',6,'https://images.dog.ceo/breeds/dachshund/daschund_wirehair.jpg','Ladra mucho al inicio, luego se hace tu amiga.'),
    ('camila@doggo.mx','Mochi','Shiba Inu','mediano',2,'https://images.dog.ceo/breeds/shiba/kurosuke01.jpg','Independiente. Si no quiere caminar, se sienta y no hay manera.'),
    ('camila@doggo.mx','Lola','Bulldog francés','chico',4,'https://images.dog.ceo/breeds/bulldog-french/n02108915_4372.jpg','Resopla y se cansa rápido. Paseos cortos y con sombra.'),
    ('andres@doggo.mx','Max','Bóxer','grande',5,'https://images.dog.ceo/breeds/boxer/n02108089_931.jpg','Fuerte pero noble. Le encantan los niños.'),
    ('andres@doggo.mx','Bruno','Pitbull','grande',6,'https://images.dog.ceo/breeds/pitbull/dog-3981540_1280.jpg','Un bebé gigante. Muy sociable con otros perros.'),
    ('regina@doggo.mx','Pipo','Chihuahua','chico',8,'https://images.dog.ceo/breeds/chihuahua/n02085620_4814.jpg','Pequeño pero valiente. Se enfría fácil, lleva suéter.'),
    ('regina@doggo.mx','Kira','Samoyedo','grande',3,'https://images.dog.ceo/breeds/samoyed/n02111889_1472.jpg','Una nube con patas. Cepillar después del paseo.'),
    ('emiliano@doggo.mx','Gordo','Pug','chico',5,'https://images.dog.ceo/breeds/pug/n02110958_15626.jpg','Dramático. Cuidar que no coma del piso.')
  ) as m(email, nombre, raza, tamano, edad, foto, notas)
  join _u u on u.email = m.email;

  create temp table _s (k int, dueno text, mascota text, tipo text, titulo text, descr text, horas int, dur int, colonia text, pago int,
    estado text, paseador text, pe int, pc text, de int, dc text, id uuid default gen_random_uuid()) on commit drop;
  insert into _s (k,dueno,mascota,tipo,titulo,descr,horas,dur,colonia,pago,estado,paseador,pe,pc,de,dc) values
  (1,'sofia@doggo.mx','Rocky','paseo','Paseo matutino en el Parque México','Un paseo con calma, que Rocky tenga tiempo de olfatear.',-480,60,'Roma Norte',150,'completada','valeria@doggo.mx',5,'Valeria es un sol, Rocky regresó feliz y cansadísimo.',5,'Sofía muy puntual y clara con las indicaciones.'),
  (2,'sofia@doggo.mx','Luna','paseo','Luna necesita estirar las patas','',-336,45,'Roma Norte',120,'completada','valeria@doggo.mx',5,'Súper cuidadosa con Luna, mandó fotos de todo el paseo.',5,'Luna es un encanto y su dueña es muy amable.'),
  (3,'diego@doggo.mx','Toby','paseo','Paseo con Toby por Amsterdam','Ojo: Toby sigue olores, siempre con arnés.',-288,60,'Condesa',150,'completada','valeria@doggo.mx',5,'A Toby le brillan los ojos cuando ve a Valeria. Muy profesional.',4,'Todo muy bien, solo que Toby tiene mucha energía jaja.'),
  (4,'andres@doggo.mx','Max','paseo','Paseo largo para Max','',-216,90,'Polanco',200,'completada','valeria@doggo.mx',4,'Buen paseo, llegó diez minutos tarde pero avisó antes.',5,'Max se portó increíble, gracias.'),
  (5,'regina@doggo.mx','Pipo','paseo','Paseíto corto para Pipo','Lleva suéter, se enfría rápido.',-168,30,'Juárez',80,'completada','valeria@doggo.mx',5,'Pipo regresó feliz y bien abrigadito. Muy atenta.',5,'Regina es un amor, repetimos cuando quiera.'),
  (6,'diego@doggo.mx','Pelusa','paseo','Paseo tranquilo para Pelusa','Es miedosa con las motos.',-432,45,'Condesa',120,'completada','mateo@doggo.mx',5,'Mateo es muy paciente con Pelusa, que es bien miedosa.',5,'Diego muy atento y puntual.'),
  (7,'emiliano@doggo.mx','Gordo','paseo','Paseo para Gordo en Escandón','',-264,40,'Escandón',100,'completada','mateo@doggo.mx',4,'Buen servicio, lo volvería a contratar.',5,'Gordo se portó dramático pero adorable.'),
  (8,'sofia@doggo.mx','Rocky','paseo','Carrera ligera con Rocky','Rocky aguanta ritmo medio.',-144,60,'Roma Norte',150,'completada','mateo@doggo.mx',5,'Rocky y Mateo hicieron muy buen equipo.',4,'Todo bien, Rocky se emocionó con las ardillas.'),
  (9,'andres@doggo.mx','Bruno','paseo','Paseo de Bruno por Polanco','',-384,60,'Polanco',150,'completada','camila@doggo.mx',5,'Camila le tiene paciencia a Bruno. ¡Súper recomendada!',5,'Andrés es muy amable y confiable.'),
  (10,'regina@doggo.mx','Kira','paseo','Kira y su paseo de domingo','Cepillar después del paseo, por favor.',-240,120,'Juárez',200,'completada','camila@doggo.mx',5,'Kira quedó feliz y hasta la cepilló. 10/10.',5,'Regina es de las mejores dueñas con las que he trabajado.'),
  (11,'emiliano@doggo.mx','Gordo','paseo','Paseo corto para Gordo','',-120,30,'Escandón',80,'completada','camila@doggo.mx',5,'Gordo es un payaso, nos reímos todo el camino.',5,'Emiliano muy puntual y amable.'),
  (12,'valeria@doggo.mx','Canela','paseo','Paseo para Canela','',-192,45,'Coyoacán',120,'completada','camila@doggo.mx',4,'Canela se asustó un poquito al inicio, pero todo bien.',5,'Valeria sabe mucho de perros, fue muy fácil.'),
  (13,'sofia@doggo.mx','Luna','paseo','Primer paseo con un nuevo vecino','',-72,60,'Roma Norte',150,'completada','emiliano@doggo.mx',5,'Su primer paseo y salió perfecto, Luna ya lo quiere.',null,null),
  (14,'diego@doggo.mx','Toby','paseo','Paseo vespertino de Toby','Salida de una hora, arnés incluido.',20,60,'Condesa',150,'asignada','mateo@doggo.mx',null,null,null,null),
  (15,'regina@doggo.mx','Kira','paseo','Kira necesita un paseo largo','Parque Hundido o alrededores. Es grande pero muy dócil.',30,90,'Narvarte',200,'abierta',null,null,null,null,null),
  (16,'andres@doggo.mx','Max','paseo','Paseo vespertino de Max','',26,60,'Polanco',150,'abierta',null,null,null,null,null),
  (17,'emiliano@doggo.mx','Gordo','cuidado','Cuidar a Gordo mientras salgo','Unas 4 horas en mi casa, tiene su cama y juguetes.',48,240,'Escandón',350,'abierta',null,null,null,null,null),
  (18,'camila@doggo.mx','Lola','paseo','Paseo corto para Lola','Con sombra y sin prisa, se cansa rápido.',22,30,'Del Valle',80,'abierta',null,null,null,null,null),
  (19,'valeria@doggo.mx','Canela','paseo','Canela quiere ir a Viveros','',52,60,'Coyoacán',130,'abierta',null,null,null,null,null),
  (20,'mateo@doggo.mx','Thor','paseo','Thor necesita correr','Husky de 25 kg con energía infinita. Pide carrera, no paseo.',72,90,'Narvarte',180,'abierta',null,null,null,null,null);

  insert into public.solicitudes (id, dueno_id, mascota_id, tipo, titulo, descripcion, fecha_hora, duracion_min, colonia, pago_mxn, estado, paseador_id, creado_en)
  select s.id, d.id, m.id, s.tipo, s.titulo, nullif(s.descr, ''), now() + make_interval(hours => s.horas), s.dur, s.colonia, s.pago, s.estado, p.id,
         least(now() - make_interval(mins => (21 - s.k) * 7), now() + make_interval(hours => s.horas) - interval '1 day')
  from _s s
  join _u d on d.email = s.dueno
  join public.mascotas m on m.dueno_id = d.id and m.nombre = s.mascota
  left join _u p on p.email = s.paseador;

  insert into public.postulaciones (solicitud_id, paseador_id, mensaje, estado)
  select s.id, p.id, 'Me encantaría pasearlo, vivo cerca y tengo experiencia.', 'aceptada'
  from _s s join _u p on p.email = s.paseador where s.estado in ('completada', 'asignada');

  insert into public.postulaciones (solicitud_id, paseador_id, mensaje)
  select s.id, p.id, x.msg
  from (values
    (15,'valeria@doggo.mx','¡Hola! Soy Valeria, he paseado samoyedos antes y vivo a diez minutos.'),
    (15,'camila@doggo.mx','Me encantaría, amo a los perros grandes. Tengo tiempo toda la tarde.'),
    (16,'mateo@doggo.mx','Salgo a correr por Chapultepec, puedo llevar a Max sin problema.'),
    (18,'andres@doggo.mx','Vivo en la zona y tengo experiencia con bulldogs.'),
    (20,'camila@doggo.mx','Puedo llevarlo a correr al Parque Hundido.')
  ) as x(k, email, msg)
  join _s s on s.k = x.k join _u p on p.email = x.email;

  insert into public.resenas (solicitud_id, autor_id, destinatario_id, estrellas, comentario, creado_en)
  select s.id, d.id, p.id, s.pe, s.pc, now() + make_interval(hours => s.horas) + interval '3 hours'
  from _s s join _u d on d.email = s.dueno join _u p on p.email = s.paseador where s.estado = 'completada' and s.pe is not null;

  insert into public.resenas (solicitud_id, autor_id, destinatario_id, estrellas, comentario, creado_en)
  select s.id, p.id, d.id, s.de, s.dc, now() + make_interval(hours => s.horas) + interval '5 hours'
  from _s s join _u d on d.email = s.dueno join _u p on p.email = s.paseador where s.estado = 'completada' and s.de is not null;

  delete from public.notificaciones;
end
$seed$;
