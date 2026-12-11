import Link from "next/link";
import { Banknote, CheckCircle2, Footprints, Megaphone, HandHeart, Star } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { createClient } from "@/lib/supabase/server";
import { EstadoPill, IconBubble, Photo, Stars, Vacio, btn, card } from "@/components/ui";
import { Counter } from "@/components/counter";
import { duracion, fechaCorta, mxn } from "@/lib/utils";
import type { Mascota, PerfilRating, Resena, Solicitud } from "@/lib/types";

export const metadata = { title: "Mis paseos · Doggo" };
type Fila = Solicitud & { mascota: Mascota; pendiente?: boolean };

export default async function MisPaseos({ searchParams }: { searchParams: Promise<{ rol?: string }> }) {
  const { rol } = await searchParams;
  const tab = rol === "paseador" ? "paseador" : "dueno";
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const uid = user!.id;

  const [{ data: comoDueno }, { data: comoPaseador }, { data: misPosts }, { data: yo }] = await Promise.all([
    supabase.from("solicitudes").select("*, mascota:mascotas(*)").eq("dueno_id", uid).order("fecha_hora", { ascending: false }),
    supabase.from("solicitudes").select("*, mascota:mascotas(*)").eq("paseador_id", uid).order("fecha_hora", { ascending: false }),
    supabase.from("postulaciones").select("solicitud:solicitudes(*, mascota:mascotas(*))").eq("paseador_id", uid).eq("estado", "pendiente"),
    supabase.from("perfiles_con_rating").select("*").eq("id", uid).single(),
  ]);
  const perfil = yo as PerfilRating;
  const pendientes: Fila[] = ((misPosts ?? []) as unknown as { solicitud: Fila | null }[]).flatMap((p) => (p.solicitud && p.solicitud.estado === "abierta" ? [{ ...p.solicitud, pendiente: true }] : []));
  const dueno = (comoDueno ?? []) as Fila[];
  const paseador = [...pendientes, ...((comoPaseador ?? []) as Fila[])];
  const filas = tab === "dueno" ? dueno : paseador;

  const ganado = ((comoPaseador ?? []) as Fila[]).filter((s) => s.estado === "completada").reduce((a, s) => a + s.pago_mxn, 0);
  const completados = Number(perfil.paseos_completados) + Number(perfil.paseos_como_dueno);

  const idsCompletadas = filas.filter((s) => s.estado === "completada").map((s) => s.id);
  const { data: res } = idsCompletadas.length ? await supabase.from("resenas").select("*").in("solicitud_id", idsCompletadas) : { data: [] };
  const resenas = (res ?? []) as Resena[];

  const tabCls = (on: boolean) => `rounded-full px-5 py-2 font-extrabold transition duration-300 hover:-translate-y-0.5 ${on ? "bg-brand-gradient text-white shadow-lg shadow-orange-300/50" : "bg-white text-muted shadow-sm"}`;

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-5 py-8">
      <PageHeader icon={Footprints} titulo="Mis paseos" texto="Tu historial, tus estrellas y el efectivo que has ganado." />
      <div className="grid grid-cols-3 gap-3 text-center">
        <div className={`${card} card-lift flex flex-col items-center gap-2 p-4`}><IconBubble icon={CheckCircle2} size="size-11" /><p className="text-3xl font-black md:text-4xl"><Counter to={completados} /></p><p className="text-xs font-bold text-muted">Paseos completados</p></div>
        <div className={`${card} card-lift flex flex-col items-center gap-2 p-4`}><IconBubble icon={Star} size="size-11" /><p className="text-3xl font-black md:text-4xl"><Counter to={Number(perfil.promedio)} decimals={1} /></p><p className="text-xs font-bold text-muted">Promedio</p></div>
        <div className={`${card} card-lift flex flex-col items-center gap-2 p-4`}><IconBubble icon={Banknote} size="size-11" /><p className="text-3xl font-black text-emerald-600 md:text-4xl"><Counter to={ganado} prefix="$" /></p><p className="text-xs font-bold text-muted">Ganado en efectivo</p></div>
      </div>
      <div className="flex gap-2">
        <Link href="/mis-paseos?rol=dueno" className={tabCls(tab === "dueno")}>Como dueño ({dueno.length})</Link>
        <Link href="/mis-paseos?rol=paseador" className={tabCls(tab === "paseador")}>Como paseador ({paseador.length})</Link>
      </div>

      {filas.length === 0 ? (
        <Vacio icon={tab === "dueno" ? Megaphone : HandHeart} titulo="Todavía no hay nada aquí" texto={tab === "dueno" ? "Publica tu primera solicitud y encuentra paseador en tu colonia." : "Explora las solicitudes abiertas y postúlate con un clic."}>
          <Link href={tab === "dueno" ? "/publicar" : "/explorar"} className={btn}>{tab === "dueno" ? "Publicar solicitud" : "Explorar"}</Link>
        </Vacio>
      ) : (
        <ol className="relative space-y-4 border-l-4 border-orange-200 pl-5">
          {filas.map((s) => {
            const mia = resenas.find((r) => r.autor_id === uid && r.solicitud_id === s.id);
            const recibida = resenas.find((r) => r.destinatario_id === uid && r.solicitud_id === s.id);
            return (
              <li key={s.id + (s.pendiente ? "p" : "")} className="relative">
                <span className="absolute -left-[31px] top-6 size-4 rounded-full border-4 border-cream bg-brand-gradient shadow" />
                <Link href={`/solicitud/${s.id}`} className={`${card} card-lift group flex gap-4 p-3`}>
                  <Photo src={s.mascota.foto_url} alt={s.mascota.nombre} className="size-24 shrink-0 rounded-2xl" sizes="96px" />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <EstadoPill estado={s.pendiente ? "pendiente" : s.estado} />
                      <span className="text-xs font-bold text-muted">{fechaCorta(s.fecha_hora)}</span>
                    </div>
                    <h3 className="truncate font-black">{s.titulo}</h3>
                    <p className="text-sm font-semibold text-muted">{s.mascota.nombre} · {s.colonia} · {duracion(s.duracion_min)} · {mxn(s.pago_mxn)}</p>
                    {recibida && <div className="flex items-center gap-1 text-sm"><Stars value={recibida.estrellas} /> <span className="truncate text-muted">{recibida.comentario}</span></div>}
                    {s.estado === "completada" && !mia && <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-800"><Star className="size-3.5 fill-amber-400 text-amber-400" />Dejar reseña</span>}
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
