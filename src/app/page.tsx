import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Banknote, CalendarCheck, Crown, Dog, Footprints, HeartHandshake, MapPin, PawPrint, ShieldCheck, Sparkles, Star, Trophy, UserCheck, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Avatar, Badges, IconBubble, Photo, Stars, btn, card } from "@/components/ui";
import { Counter } from "@/components/counter";
import { Reveal } from "@/components/reveal";
import { RecientesVivo, type Reciente } from "@/components/recientes-vivo";
import { CarruselResenas, type ResenaPublica } from "@/components/carrusel-resenas";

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
const COLONIAS = ["Roma Norte", "Condesa", "Coyoacán", "Narvarte", "Del Valle", "Polanco", "Juárez", "Escandón", "Santa María la Ribera", "Xoco"];
const PASOS = [
  { icon: CalendarCheck, t: "Publica tu solicitud", d: "Elige a tu mascota, el día, la hora y cuánto pagas en efectivo." },
  { icon: UserCheck, t: "Elige a tu vecino", d: "Revisa quién se postuló, sus estrellas y sus paseos completados." },
  { icon: Star, t: "Califícense", d: "Al terminar, ambos dejan reseña y ganan insignias." },
];
const MEDALLAS = ["bg-gradient-to-br from-amber-300 to-yellow-500 text-white", "bg-gradient-to-br from-slate-300 to-slate-400 text-white", "bg-gradient-to-br from-orange-300 to-amber-700 text-white", "bg-brand-soft text-orange-800", "bg-brand-soft text-orange-800"];

function diaActual() { return Math.floor(Date.now() / 86400000); }

export default async function Home() {
  const supabase = await createClient();
  const [{ data: { user } }, { data }, { data: resenasData }] = await Promise.all([supabase.auth.getUser(), supabase.rpc("home_publico"), supabase.rpc("resenas_publicas")]);
  const resenas = (resenasData ?? []) as ResenaPublica[];
  const h = (data ?? { paseos: 0, vecinos: 0, mascotas: 0, recientes: [], destacados: [], perro_del_dia: null }) as Home;
  const dia = diaActual();
  const perro = h.perro_del_dia;

  return (
    <div className="space-y-24 pb-20">
      {/* HERO */}
      <section className="mx-auto max-w-6xl px-3 pt-4">
        <div className="relative overflow-hidden rounded-[3rem] bg-brand-gradient px-6 py-12 text-white shadow-2xl shadow-orange-500/30 md:px-14 md:py-16">
          <div className="animate-blob absolute -right-24 -top-24 size-96 bg-white/15" />
          <div className="animate-blob absolute -bottom-32 left-1/3 size-80 bg-amber-200/20 [animation-delay:3s]" />
          <div className="relative grid items-center gap-10 md:grid-cols-[1.1fr_1fr]">
            <div className="space-y-6">
              <span className="animate-pop-in inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-1.5 text-sm font-extrabold backdrop-blur"><MapPin className="size-4" /> Vecinos de toda la CDMX</span>
              <h1 className="animate-pop-in text-5xl font-black leading-[1.02] [animation-delay:100ms] md:text-7xl">Tu doggo nunca camina <span className="relative inline-block text-amber-100">solo<svg viewBox="0 0 200 12" className="absolute -bottom-2 left-0 w-full" fill="none"><path d="M2 8 C 50 0, 150 0, 198 8" stroke="white" strokeWidth="5" strokeLinecap="round" /></svg></span></h1>
              <p className="animate-pop-in max-w-md text-lg font-semibold text-white/90 [animation-delay:200ms]">Encuentra a alguien de tu colonia que pasee a tu mascota, o gana dinero en efectivo paseando la de otros.</p>
              <div className="animate-pop-in flex flex-wrap gap-3 [animation-delay:300ms]">
                <Link href={user ? "/publicar" : "/registro"} className="btn-shine inline-flex items-center gap-2 rounded-2xl bg-white px-7 py-4 text-lg font-black text-brand shadow-xl transition duration-300 hover:-translate-y-1 hover:scale-105 active:scale-95">Publicar solicitud <ArrowRight className="size-5" /></Link>
                <Link href={user ? "/explorar" : "/registro"} className="inline-flex items-center gap-2 rounded-2xl border-2 border-white/80 px-7 py-4 text-lg font-black text-white transition duration-300 hover:-translate-y-1 hover:bg-white/20 active:scale-95"><Footprints className="size-5" /> Quiero pasear</Link>
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-md">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[3rem] rounded-tr-[8rem] border-8 border-white/30 shadow-2xl">
                <Image src="https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=1000&q=80" alt="Perro feliz" fill priority sizes="(max-width: 768px) 90vw, 440px" className="object-cover" />
              </div>
              <div className="animate-float absolute -bottom-5 -left-4 flex items-center gap-3 rounded-3xl bg-white px-4 py-3 text-ink shadow-2xl md:-left-10">
                <IconBubble icon={Banknote} size="size-11" />
                <div><p className="text-xs font-bold text-muted">Pago en efectivo</p><p className="text-xl font-black leading-none">$150 MXN</p></div>
              </div>
              <div className="animate-float absolute -right-3 top-10 flex items-center gap-2 rounded-2xl bg-mint px-4 py-3 font-black text-white shadow-2xl [--r:3deg] [animation-delay:1.5s] md:-right-8">
                <ShieldCheck className="size-5" /> Solo tu colonia
              </div>
            </div>
          </div>
        </div>
        {/* contadores */}
        <div className="relative z-10 -mt-10 grid grid-cols-3 gap-2 px-3 md:gap-5 md:px-10">
          {[[Footprints, h.paseos, "Paseos completados"], [Users, h.vecinos, "Vecinos registrados"], [Dog, h.mascotas, "Mascotas felices"]].map(([Icon, n, t], i) => {
            const I = Icon as typeof Dog;
            return (
              <Reveal key={t as string} delay={i * 120}>
                <div className={`${card} flex flex-col items-center gap-1 px-2 py-5 text-center md:flex-row md:justify-center md:gap-4 md:py-6`}>
                  <IconBubble icon={I} size="size-11 md:size-14" />
                  <div><p className="text-3xl font-black leading-none md:text-5xl"><Counter to={n as number} /></p><p className="mt-1 text-[11px] font-bold text-muted md:text-sm">{t as string}</p></div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* colonias marquee */}
      <div className="overflow-hidden border-y border-orange-200/60 bg-white/50 py-4 backdrop-blur">
        <div className="animate-marquee flex w-max gap-4">
          {[...COLONIAS, ...COLONIAS, ...COLONIAS, ...COLONIAS].map((c, i) => (
            <span key={i} className="flex items-center gap-2 rounded-full bg-white px-5 py-2 font-extrabold text-muted shadow-sm"><MapPin className="size-4 text-brand" />{c}</span>
          ))}
        </div>
      </div>

      {/* cómo funciona */}
      <section className="mx-auto max-w-6xl px-5">
        <Reveal><h2 className="text-center text-4xl font-black md:text-5xl">Así de fácil con <span className="text-gradient">tus vecinos</span></h2></Reveal>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {PASOS.map(({ icon, t, d }, i) => (
            <Reveal key={t} delay={i * 150}>
              <div className={`${card} card-lift relative h-full p-7`}>
                <span className="absolute right-6 top-4 text-7xl font-black text-brand-soft">{i + 1}</span>
                <IconBubble icon={icon} size="size-16" />
                <h3 className="mt-5 text-2xl font-black">{t}</h3>
                <p className="mt-2 text-muted">{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* perro del día */}
      {perro && (
        <section className="mx-auto max-w-6xl px-3">
          <Reveal>
            <div className="group relative overflow-hidden rounded-[3rem] shadow-2xl shadow-orange-900/20">
              <Photo src={perro.foto_url} alt={perro.nombre} className="aspect-[4/5] md:aspect-[16/8]" sizes="(max-width: 1200px) 100vw, 1150px" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
              <span className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 font-extrabold text-brand shadow-lg backdrop-blur"><Crown className="size-4" /> Perro del día</span>
              <div className="absolute inset-x-0 bottom-0 space-y-2 p-7 text-white md:p-12">
                <p className="text-5xl font-black md:text-7xl">{perro.nombre}</p>
                <p className="flex flex-wrap items-center gap-3 text-lg font-bold text-white/90">{perro.raza}<span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-3 py-1 text-sm backdrop-blur"><MapPin className="size-4" />{perro.colonia}</span></p>
                <p className="max-w-xl text-xl font-semibold italic text-amber-100">“{FRASES[(dia + perro.id.charCodeAt(0)) % FRASES.length]}”</p>
              </div>
            </div>
          </Reveal>
        </section>
      )}

      {/* destacados */}
      {h.destacados.length > 0 && (
        <section className="mx-auto max-w-6xl space-y-6">
          <Reveal><h2 className="flex items-center gap-3 px-5 text-4xl font-black"><Sparkles className="size-8 text-brand" /> Paseadores destacados</h2></Reveal>
          <div className="flex snap-x gap-5 overflow-x-auto px-5 pb-6 pt-2">
            {h.destacados.map((p, i) => (
              <Link key={p.id} href={user ? `/perfil/${p.id}` : "/registro"} className="card-lift group relative w-72 shrink-0 snap-start overflow-hidden rounded-[2rem] bg-white shadow-[0_10px_30px_-12px_rgba(120,70,20,0.28)]" style={{ animation: `pop-in .6s ${i * 90}ms both` }}>
                <div className="h-24 bg-brand-gradient" />
                <div className="-mt-12 space-y-3 px-5 pb-6 text-center">
                  <div className="flex justify-center"><Avatar src={p.foto_url} name={p.nombre} size={92} ring="ring-white" /></div>
                  <p className="text-xl font-black">{p.nombre}</p>
                  <p className="flex items-center justify-center gap-1 text-sm font-bold text-muted"><MapPin className="size-4 text-brand" />{p.colonia}</p>
                  <div className="flex justify-center"><Stars value={p.promedio} count={p.total_resenas} /></div>
                  <div className="flex justify-center"><Badges p={{ promedio_paseador: p.promedio, resenas_paseador: p.total_resenas, paseos_completados: p.paseos_completados, promedio_dueno: 0, resenas_dueno: 0, paseos_como_dueno: 0 }} /></div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* recientes */}
      <section className="mx-auto max-w-6xl space-y-6 px-5">
        <Reveal>
          <h2 className="flex flex-wrap items-center gap-3 text-4xl font-black">
            <PawPrint className="size-8 text-brand" /> Solicitudes recientes
            {user && <span className="inline-flex items-center gap-2 rounded-full bg-mint-soft px-3 py-1 text-sm font-extrabold text-emerald-800"><span className="animate-ring inline-block size-2.5 rounded-full bg-mint" />en vivo</span>}
          </h2>
        </Reveal>
        <RecientesVivo inicial={h.recientes} logueado={!!user} />
        <div className="text-center"><Link href={user ? "/explorar" : "/registro"} className={btn}>Ver todas <ArrowRight className="size-5" /></Link></div>
      </section>

      {/* reseñas */}
      {resenas.length >= 3 && (
        <section className="space-y-6">
          <Reveal>
            <div className="mx-auto max-w-6xl px-5 text-center">
              <h2 className="text-4xl font-black md:text-5xl">Lo que dicen <span className="text-gradient">los vecinos</span></h2>
              <p className="mt-2 text-lg text-muted">Reseñas reales de paseos reales.</p>
            </div>
          </Reveal>
          <CarruselResenas resenas={resenas} />
        </section>
      )}

      {/* ranking */}
      {h.destacados.length > 0 && (
        <section className="mx-auto max-w-3xl space-y-5 px-5">
          <Reveal><h2 className="flex items-center gap-3 text-4xl font-black"><Trophy className="size-8 text-amber-500" /> Mejores vecinos de la semana</h2></Reveal>
          <ol className="space-y-3">
            {h.destacados.slice(0, 5).map((p, i) => (
              <Reveal key={p.id} delay={i * 90}>
                <li className={`${card} card-lift flex items-center gap-4 p-4 ${i === 0 ? "ring-4 ring-amber-300" : ""}`}>
                  <span className={`grid size-12 shrink-0 place-items-center rounded-2xl text-xl font-black shadow-md ${MEDALLAS[i]}`}>{i < 3 ? <Trophy className="size-6" /> : i + 1}</span>
                  <Avatar src={p.foto_url} name={p.nombre} size={52} />
                  <div className="min-w-0 flex-1"><p className="truncate text-lg font-black">{p.nombre}</p><p className="text-sm font-semibold text-muted">{p.colonia} · {p.paseos_completados} paseos</p></div>
                  <Stars value={p.promedio} count={p.total_resenas} />
                </li>
              </Reveal>
            ))}
          </ol>
        </section>
      )}

      {/* CTA final */}
      <section className="mx-auto max-w-6xl px-3">
        <Reveal>
          <div className="relative overflow-hidden rounded-[3rem] bg-ink px-8 py-14 text-center text-white shadow-2xl">
            <div className="animate-blob absolute -left-20 -top-20 size-72 bg-brand/40" />
            <div className="animate-blob absolute -bottom-24 -right-16 size-80 bg-mint/30 [animation-delay:4s]" />
            <div className="relative space-y-5">
              <HeartHandshake className="animate-wiggle mx-auto size-14 text-amber-300" />
              <h2 className="text-4xl font-black md:text-5xl">Únete al barrio que cuida a sus perros</h2>
              <p className="mx-auto max-w-lg text-lg text-white/80">Crea tu cuenta en menos de un minuto. Sin comisiones y sin pagos en la app: todo en efectivo, en persona.</p>
              <Link href={user ? "/explorar" : "/registro"} className="btn-shine inline-flex items-center gap-2 rounded-2xl bg-brand-gradient px-8 py-4 text-lg font-black shadow-xl shadow-orange-500/40 transition hover:-translate-y-1 hover:scale-105 active:scale-95">{user ? "Ir a explorar" : "Crear mi cuenta"} <ArrowRight className="size-5" /></Link>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
