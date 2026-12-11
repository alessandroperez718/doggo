import Link from "next/link";
import { notFound } from "next/navigation";
import { Dog, Home, MapPin, MessageCircle, Star } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Avatar, Badges, IconBubble, Stars, Vacio, btnGhost, card } from "@/components/ui";
import { Counter } from "@/components/counter";
import { hace } from "@/lib/utils";
import type { Mascota, PerfilRating, Resena } from "@/lib/types";
import { PetCard } from "@/components/pet-card";

export default async function Perfil({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: p } = await supabase.from("perfiles_con_rating").select("*").eq("id", id).maybeSingle();
  if (!p) notFound();
  const perfil = p as PerfilRating;
  const [{ data: res }, { data: masc }] = await Promise.all([
    supabase.from("resenas").select("*").eq("destinatario_id", id).order("creado_en", { ascending: false }).limit(30),
    supabase.from("mascotas").select("*").eq("dueno_id", id).order("creado_en"),
  ]);
  const resenas = (res ?? []) as Resena[];
  const autorIds = [...new Set(resenas.map((r) => r.autor_id))];
  const { data: autores } = autorIds.length ? await supabase.from("perfiles").select("id,nombre,foto_url").in("id", autorIds) : { data: [] };
  const mapa = new Map((autores ?? []).map((a) => [a.id as string, a]));
  const mascotas = (masc ?? []) as Mascota[];
  const esYo = user?.id === id;

  return (
    <div className="mx-auto max-w-4xl pb-10">
      <div className="relative h-48 overflow-hidden bg-brand-gradient md:rounded-b-[3rem]"><div className="animate-blob absolute -right-10 -top-16 size-64 bg-white/20" /><div className="animate-blob absolute bottom-[-4rem] left-10 size-56 bg-amber-200/30 [animation-delay:3s]" /></div>
      <div className="-mt-16 px-5">
        <div className="flex flex-wrap items-end gap-4">
          <div className="animate-pop-in rounded-full bg-white p-1.5 shadow-2xl"><Avatar src={perfil.foto_url} name={perfil.nombre} size={120} ring="ring-brand" /></div>
          <div className="flex-1 pb-2">
            <h1 className="text-3xl font-black">{perfil.nombre}</h1>
            <p className="flex items-center gap-1 font-bold text-muted"><MapPin className="size-4 text-brand" />{perfil.colonia}</p>
          </div>
          {esYo && <Link href="/mascotas" className={btnGhost}>Mis mascotas</Link>}
        </div>
        <div className="mt-4 space-y-3">
          <Badges p={perfil} />
          {perfil.bio && <p className="text-lg">{perfil.bio}</p>}
        </div>
        <div className="mt-6 grid grid-cols-3 gap-3 text-center">
          <div className={`${card} card-lift flex flex-col items-center gap-2 p-4`}><IconBubble icon={Star} size="size-11" /><p className="text-3xl font-black"><Counter to={Number(perfil.promedio)} decimals={1} /></p><p className="text-xs font-bold text-muted">Promedio ({perfil.total_resenas})</p></div>
          <div className={`${card} card-lift flex flex-col items-center gap-2 p-4`}><IconBubble icon={Dog} size="size-11" /><p className="text-3xl font-black"><Counter to={Number(perfil.paseos_completados)} /></p><p className="text-xs font-bold text-muted">Paseos hechos</p></div>
          <div className={`${card} card-lift flex flex-col items-center gap-2 p-4`}><IconBubble icon={Home} size="size-11" /><p className="text-3xl font-black"><Counter to={Number(perfil.paseos_como_dueno)} /></p><p className="text-xs font-bold text-muted">Como dueño</p></div>
        </div>

        {mascotas.length > 0 && (
          <section className="mt-8">
            <h2 className="mb-3 text-2xl font-black">Sus mascotas</h2>
            <div className="grid gap-4 sm:grid-cols-2">{mascotas.map((m) => <PetCard key={m.id} m={m} />)}</div>
          </section>
        )}

        <section className="mt-8 space-y-3">
          <h2 className="flex items-center gap-3 text-2xl font-black">Reseñas <Stars value={Number(perfil.promedio)} count={Number(perfil.total_resenas)} size={20} /></h2>
          {resenas.length === 0 && <Vacio icon={MessageCircle} titulo="Aún sin reseñas" texto="Cuando complete su primer paseo, aquí aparecerán." />}
          {resenas.map((r) => {
            const a = mapa.get(r.autor_id);
            return (
              <div key={r.id} className={`${card} animate-pop-in flex gap-3 p-4`}>
                <Link href={`/perfil/${r.autor_id}`}><Avatar src={a?.foto_url} name={a?.nombre ?? "?"} size={44} /></Link>
                <div>
                  <p className="font-black">{a?.nombre} <span className="text-xs font-semibold text-muted">· {hace(r.creado_en)}</span></p>
                  <Stars value={r.estrellas} />
                  {r.comentario && <p className="mt-1">“{r.comentario}”</p>}
                </div>
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
}
