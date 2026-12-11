import Link from "next/link";
import { notFound } from "next/navigation";
import { Banknote, CalendarDays, Clock, Dog, Home, Hourglass, MapPin, MessageCircle, PartyPopper, StickyNote } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { solicitudPorId } from "@/lib/queries";
import { Avatar, Badges, EstadoPill, Photo, Stars, card } from "@/components/ui";
import { AceptarBoton, EstadoBotones, Postularse } from "@/components/acciones-solicitud";
import { ResenaForm } from "@/components/resena-form";
import { ConfetiAlMontar } from "@/components/confeti-al-montar";
import { duracion, fechaCorta, hace, mxn } from "@/lib/utils";
import type { Postulacion, PerfilRating, Resena } from "@/lib/types";

export default async function Detalle({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const s = await solicitudPorId(supabase, id);
  if (!s) notFound();

  const esDueno = s.dueno_id === user!.id;
  const esPaseador = s.paseador_id === user!.id;
  const [{ data: posts }, { data: res }] = await Promise.all([
    supabase.from("postulaciones").select("*").eq("solicitud_id", id).order("creado_en"),
    supabase.from("resenas").select("*").eq("solicitud_id", id),
  ]);
  const postulaciones = (posts ?? []) as Postulacion[];
  const resenas = (res ?? []) as Resena[];
  const ids = [...new Set([...postulaciones.map((p) => p.paseador_id), ...(s.paseador_id ? [s.paseador_id] : [])])];
  const { data: perfs } = ids.length ? await supabase.from("perfiles_con_rating").select("*").in("id", ids) : { data: [] };
  const perfil = new Map((perfs as PerfilRating[]).map((p) => [p.id, p]));
  const miPostulacion = postulaciones.find((p) => p.paseador_id === user!.id);
  const paseador = s.paseador_id ? perfil.get(s.paseador_id) : null;

  const otraParte = esDueno ? paseador : esPaseador ? s.dueno : null;
  const yaReseñe = resenas.some((r) => r.autor_id === user!.id);

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-5 py-8 lg:grid-cols-[1.1fr_1fr]">
      <div className="group">
        <Photo src={s.mascota.foto_url} alt={s.mascota.nombre} className="aspect-[4/3] rounded-[2.5rem] shadow-2xl" sizes="(max-width: 1024px) 100vw, 600px" priority />
        {s.mascota.notas && <p className="mt-4 flex gap-3 rounded-3xl bg-cream-2 p-4 font-semibold"><StickyNote className="mt-0.5 size-5 shrink-0 text-brand" /><span>Notas sobre {s.mascota.nombre}: {s.mascota.notas}</span></p>}
      </div>
      <div className="space-y-5">
        <div className="flex items-center gap-2"><EstadoPill estado={s.estado} /><span className="inline-flex items-center gap-1.5 text-sm font-bold text-muted">{s.tipo === "paseo" ? <Dog className="size-4 text-brand" /> : <Home className="size-4 text-brand" />}{s.tipo === "paseo" ? "Paseo" : "Cuidado"}</span></div>
        <h1 className="text-4xl font-black leading-tight md:text-5xl">{s.titulo}</h1>
        <p className="font-bold text-muted">{s.mascota.nombre}{s.mascota.raza ? ` · ${s.mascota.raza}` : ""}{s.mascota.tamano ? ` · ${s.mascota.tamano}` : ""}</p>
        {s.descripcion && <p>{s.descripcion}</p>}
        <ul className={`${card} grid gap-2 p-4 font-bold sm:grid-cols-2`}>
          <li className="flex items-center gap-2"><MapPin className="text-brand" />{s.colonia}</li>
          <li className="flex items-center gap-2"><Clock className="text-brand" />{duracion(s.duracion_min)}</li>
          <li className="flex items-center gap-2 sm:col-span-2"><CalendarDays className="text-brand" />{fechaCorta(s.fecha_hora)}</li>
          <li className="flex items-center gap-2 rounded-2xl bg-mint-soft p-3 text-emerald-800 sm:col-span-2"><Banknote />Pago en efectivo: {mxn(s.pago_mxn)}</li>
        </ul>
        {s.dueno && (
          <Link href={`/perfil/${s.dueno.id}`} className={`${card} flex items-center gap-3 p-4 transition hover:shadow-lg`}>
            <Avatar src={s.dueno.foto_url} name={s.dueno.nombre} size={52} />
            <div className="flex-1">
              <p className="font-black">{s.dueno.nombre} <span className="text-sm font-semibold text-muted">· dueño</span></p>
              <Stars value={s.dueno.promedio_dueno} count={s.dueno.resenas_dueno} />
            </div>
          </Link>
        )}

        {/* Acciones según el rol */}
        {!esDueno && s.estado === "abierta" && <Postularse solicitudId={s.id} userId={user!.id} yaPostulado={miPostulacion?.id ?? null} />}
        {!esDueno && !esPaseador && s.estado !== "abierta" && miPostulacion?.estado === "rechazada" && <p className="rounded-2xl bg-stone-100 p-4 font-bold text-muted">Esta solicitud se asignó a otra persona. ¡Hay más en Explorar!</p>}
        {esPaseador && s.estado === "asignada" && <ConfetiAlMontar clave={s.id} />}
        {esPaseador && s.estado === "asignada" && <p className="flex items-center gap-3 rounded-3xl bg-mint-soft p-5 text-lg font-black text-emerald-800"><PartyPopper className="size-8 shrink-0" />¡Te aceptaron! Ponte de acuerdo con el dueño y cobra en efectivo al terminar.</p>}

        {esDueno && (s.estado === "abierta" || s.estado === "asignada") && <EstadoBotones solicitudId={s.id} estado={s.estado} />}

        {esDueno && s.estado === "abierta" && (
          <section className="space-y-3">
            <h2 className="text-2xl font-black">Postulantes ({postulaciones.length})</h2>
            {postulaciones.length === 0 && <p className="flex items-center gap-3 rounded-3xl bg-white p-5 font-semibold text-muted shadow-sm"><Hourglass className="size-6 shrink-0 text-brand" />Aún nadie se postula. Te avisaremos al instante.</p>}
            {postulaciones.map((p) => {
              const pf = perfil.get(p.paseador_id);
              return (
                <div key={p.id} className={`${card} animate-pop-in space-y-2 p-4`}>
                  <div className="flex items-center gap-3">
                    <Link href={`/perfil/${p.paseador_id}`}><Avatar src={pf?.foto_url} name={pf?.nombre ?? "?"} size={52} /></Link>
                    <div className="flex-1">
                      <p className="font-black">{pf?.nombre}</p>
                      <div className="flex items-center gap-3 text-sm"><Stars value={pf?.promedio_paseador ?? 0} count={pf?.resenas_paseador} /><span className="inline-flex items-center gap-1 font-semibold text-muted"><Dog className="size-4 text-brand" />{pf?.paseos_completados ?? 0} paseos</span></div>
                    </div>
                    <AceptarBoton postulacionId={p.id} />
                  </div>
                  {pf && <Badges p={pf} />}
                  {p.mensaje && <p className="flex gap-2 rounded-2xl bg-cream-2 p-3 text-sm"><MessageCircle className="mt-0.5 size-4 shrink-0 text-brand" />{p.mensaje}</p>}
                </div>
              );
            })}
          </section>
        )}

        {paseador && s.estado !== "abierta" && (
          <Link href={`/perfil/${paseador.id}`} className={`${card} flex items-center gap-3 p-4`}>
            <Avatar src={paseador.foto_url} name={paseador.nombre} size={52} ring="ring-mint" />
            <div><p className="font-black">{paseador.nombre} <span className="text-sm font-semibold text-muted">· paseador</span></p><Stars value={paseador.promedio_paseador} count={paseador.resenas_paseador} /></div>
          </Link>
        )}

        {s.estado === "completada" && otraParte && (
          <section className="space-y-3">
            {!yaReseñe && (esDueno || esPaseador) && <ResenaForm solicitudId={s.id} autorId={user!.id} destinatarioId={otraParte.id} nombre={otraParte.nombre} />}
            {resenas.map((r) => (
              <div key={r.id} className={`${card} p-4`}>
                <Stars value={r.estrellas} /> <span className="text-xs font-semibold text-muted">{hace(r.creado_en)}</span>
                {r.comentario && <p className="mt-1">“{r.comentario}”</p>}
              </div>
            ))}
          </section>
        )}
      </div>
    </div>
  );
}
