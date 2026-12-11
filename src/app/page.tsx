import Image from "next/image";
import Link from "next/link";
import { MapPin, Trophy } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Avatar, Badges, Photo, Stars, btn, btnGhost, card } from "@/components/ui";
import { Counter } from "@/components/counter";
import { RecientesVivo, type Reciente } from "@/components/recientes-vivo";

type Destacado = { id: string; nombre: string; colonia: string; foto_url: string | null; promedio: number; total_resenas: number; paseos_completados: number };
type Home = {
  paseos: number; vecinos: number; mascotas: number; recientes: Reciente[]; destacados: Destacado[];
  perro_del_dia: { id: string; nombre: string; raza: string | null; foto_url: string; notas: string | null; colonia: string } | null;
};

const FRASES = [
  "Hoy no quiere ser perro, quiere ser protagonista.",
  "Mueve la cola más rápido que tu wifi.",
  "Experto en olfatear, mal negociador de croquetas.",
  "Dice que ya paseó, pero no cuenta el del balcón.",
  "Su deporte favorito: perseguir su propia sombra.",
  "Si ladra es porque te quiere. O por el cartero.",
];
function diaActual() { return Math.floor(Date.now() / 86400000); }
const MEDALLAS = ["🥇", "🥈", "🥉", "4", "5"];

export default async function Home() {
  const supabase = await createClient();
  const [{ data: { user } }, { data }] = await Promise.all([supabase.auth.getUser(), supabase.rpc("home_publico")]);
  const h = (data ?? { paseos: 0, vecinos: 0, mascotas: 0, recientes: [], destacados: [], perro_del_dia: null }) as Home;
  const dia = diaActual();
  const perro = h.perro_del_dia;

  return (
    <div className="space-y-16 pb-16">
      <section className="mx-auto grid max-w-6xl items-center gap-8 px-5 pt-8 md:grid-cols-2 md:pt-14">
        <div className="space-y-5">
          <span className="inline-block rounded-full bg-brand-soft px-4 py-1.5 text-sm font-extrabold text-orange-800">📍 Vecinos de toda la CDMX</span>
          <h1 className="text-5xl font-black leading-[1.05] md:text-6xl">Tu doggo nunca <span className="text-brand">camina solo</span></h1>
          <p className="max-w-md text-lg text-muted">Encuentra a alguien de tu colonia que pasee a tu mascota, o gana dinero en efectivo paseando la de otros.</p>
          <div className="flex flex-wrap gap-3">
            <Link href={user ? "/publicar" : "/registro"} className={btn}>📣 Publicar solicitud</Link>
            <Link href={user ? "/explorar" : "/registro"} className={btnGhost}>🦮 Quiero pasear</Link>
          </div>
        </div>
        <div className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2.5rem] shadow-2xl md:rotate-2">
            <Image src="https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=1000&q=80" alt="Perro feliz" fill priority sizes="(max-width: 768px) 100vw, 500px" className="object-cover" />
          </div>
          <div className="animate-float absolute -bottom-4 -left-2 rounded-2xl bg-white px-4 py-3 shadow-xl">
            <p className="text-xs font-bold text-muted">Pago en efectivo</p><p className="text-xl font-black text-brand">$150 MXN</p>
          </div>
          <div className="animate-float absolute -right-2 top-8 rounded-2xl bg-mint px-4 py-3 font-black text-white shadow-xl [animation-delay:1.5s]">⭐ Vecinos calificados</div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl grid-cols-3 gap-3 px-5 text-center">
        {[["🦮", h.paseos, "Paseos completados"], ["🏘️", h.vecinos, "Vecinos registrados"], ["🐶", h.mascotas, "Mascotas felices"]].map(([e, n, t]) => (
          <div key={t as string} className="rounded-3xl bg-brand px-2 py-5 text-white shadow-lg shadow-orange-300/40">
            <p className="text-3xl font-black md:text-5xl"><Counter to={n as number} /></p>
            <p className="text-xs font-bold opacity-90 md:text-base">{e} {t}</p>
          </div>
        ))}
      </section>

      {perro && (
        <section className="mx-auto max-w-6xl px-5">
          <h2 className="mb-4 text-3xl font-black">🐕 Perro del día</h2>
          <div className={`${card} group grid overflow-hidden md:grid-cols-2`}>
            <Photo src={perro.foto_url} alt={perro.nombre} className="aspect-[4/3] md:aspect-auto md:min-h-80" sizes="(max-width: 768px) 100vw, 600px" />
            <div className="flex flex-col justify-center gap-3 bg-gradient-to-br from-brand-soft to-white p-8">
              <p className="text-5xl font-black">{perro.nombre}</p>
              <p className="text-lg font-bold text-muted">{perro.raza} · <MapPin className="inline size-4 text-brand" /> {perro.colonia}</p>
              <p className="text-xl font-semibold italic">“{FRASES[(dia + perro.id.charCodeAt(0)) % FRASES.length]}”</p>
            </div>
          </div>
        </section>
      )}

      {h.destacados.length > 0 && (
        <section className="mx-auto max-w-6xl space-y-4">
          <h2 className="px-5 text-3xl font-black">⭐ Paseadores destacados</h2>
          <div className="flex snap-x gap-4 overflow-x-auto px-5 pb-3">
            {h.destacados.map((p) => (
              <Link key={p.id} href={user ? `/perfil/${p.id}` : "/registro"} className={`${card} card-lift w-64 shrink-0 snap-start space-y-3 p-5 text-center`}>
                <div className="flex justify-center"><Avatar src={p.foto_url} name={p.nombre} size={84} /></div>
                <p className="text-lg font-black">{p.nombre}</p>
                <p className="text-sm font-semibold text-muted">📍 {p.colonia}</p>
                <div className="flex justify-center"><Stars value={p.promedio} count={p.total_resenas} /></div>
                <div className="flex justify-center"><Badges p={{ promedio_paseador: p.promedio, resenas_paseador: p.total_resenas, paseos_completados: p.paseos_completados, promedio_dueno: 0, resenas_dueno: 0, paseos_como_dueno: 0 }} /></div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-6xl space-y-4 px-5">
        <h2 className="flex items-center gap-3 text-3xl font-black">🆕 Solicitudes recientes {user && <span className="rounded-full bg-mint-soft px-3 py-1 text-xs font-extrabold text-emerald-800"><span className="mr-1 inline-block size-2 animate-pulse rounded-full bg-mint" />en vivo</span>}</h2>
        <RecientesVivo inicial={h.recientes} logueado={!!user} />
        <div className="text-center"><Link href={user ? "/explorar" : "/registro"} className={btnGhost}>Ver todas</Link></div>
      </section>

      {h.destacados.length > 0 && (
        <section className="mx-auto max-w-3xl space-y-4 px-5">
          <h2 className="flex items-center gap-2 text-3xl font-black"><Trophy className="text-amber-500" /> Mejores vecinos de la semana</h2>
          <ol className="space-y-3">
            {h.destacados.slice(0, 5).map((p, i) => (
              <li key={p.id} className={`${card} flex items-center gap-4 p-4 ${i === 0 ? "ring-4 ring-amber-300" : ""}`}>
                <span className="w-10 text-center text-3xl font-black">{MEDALLAS[i]}</span>
                <Avatar src={p.foto_url} name={p.nombre} size={48} />
                <div className="flex-1"><p className="font-black">{p.nombre}</p><p className="text-sm font-semibold text-muted">{p.colonia} · {p.paseos_completados} paseos</p></div>
                <Stars value={p.promedio} count={p.total_resenas} />
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
