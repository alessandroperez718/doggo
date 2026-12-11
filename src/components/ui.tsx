import Image from "next/image";
import { BadgeCheck, Medal, PawPrint, Sprout, Star, type LucideIcon } from "lucide-react";
import type { Insignia } from "@/lib/utils";
import { insignias } from "@/lib/utils";

export function Photo({ src, alt, className = "", sizes = "(max-width: 768px) 100vw, 400px", priority = false }: {
  src?: string | null; alt: string; className?: string; sizes?: string; priority?: boolean;
}) {
  return (
    <div className={`relative overflow-hidden bg-brand-soft ${className}`}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover transition duration-700 group-hover:scale-110" />
      ) : (
        <div className="grid h-full w-full place-items-center bg-brand-gradient text-white"><PawPrint className="size-1/3" /></div>
      )}
    </div>
  );
}

export function Avatar({ src, name, size = 40, ring = "ring-brand" }: { src?: string | null; name: string; size?: number; ring?: string }) {
  return (
    <span
      className={`relative inline-block shrink-0 overflow-hidden rounded-full bg-brand-soft ring-[3px] ring-offset-2 ring-offset-white transition duration-300 hover:scale-105 ${ring}`}
      style={{ width: size, height: size }}
    >
      {src ? (
        <Image src={src} alt={name} fill sizes={`${size}px`} className="object-cover" />
      ) : (
        <span className="grid h-full w-full place-items-center bg-brand-gradient font-black text-white" style={{ fontSize: size * 0.45 }}>
          {name.slice(0, 1).toUpperCase()}
        </span>
      )}
    </span>
  );
}

export function Stars({ value, count, size = 16 }: { value: number; count?: number; size?: number }) {
  const sinDatos = count === 0 || !value;
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-sm font-extrabold text-amber-900">
      <Star className="fill-amber-400 text-amber-400" style={{ width: size, height: size }} />
      {sinDatos ? <span className="text-muted">Nuevo</span> : <>{Number(value).toFixed(1)}{count !== undefined && <span className="font-semibold text-muted">({count})</span>}</>}
    </span>
  );
}

const ICONOS: Record<string, LucideIcon> = { star: Star, medal: Medal, shield: BadgeCheck, sprout: Sprout };

export function Badge({ b }: { b: Insignia }) {
  const Icon = ICONOS[b.icono] ?? Star;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold shadow-sm transition hover:scale-105 ${b.color}`}>
      <Icon className="size-3.5" /> {b.etiqueta}
    </span>
  );
}

export function Badges({ p }: { p: Parameters<typeof insignias>[0] }) {
  return <div className="flex flex-wrap gap-1.5">{insignias(p).map((b) => <Badge key={b.id} b={b} />)}</div>;
}

export function IconBubble({ icon: Icon, className = "", size = "size-12" }: { icon: LucideIcon; className?: string; size?: string }) {
  return <span className={`grid shrink-0 place-items-center rounded-2xl bg-brand-gradient text-white shadow-lg shadow-orange-300/50 ${size} ${className}`}><Icon className="size-1/2" /></span>;
}

export function Vacio({ icon: Icon, titulo, texto, children }: { icon: LucideIcon; titulo: string; texto?: string; children?: React.ReactNode }) {
  return (
    <div className="animate-pop-in rounded-[2rem] border-2 border-dashed border-orange-200 bg-white/70 px-6 py-14 text-center backdrop-blur">
      <div className="animate-float mx-auto grid size-20 place-items-center rounded-[1.6rem] bg-brand-gradient text-white shadow-xl shadow-orange-300/50"><Icon className="size-9" /></div>
      <h3 className="mt-4 text-xl font-black">{titulo}</h3>
      {texto && <p className="mx-auto mt-1 max-w-sm text-muted">{texto}</p>}
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}

export const btn = "btn-shine inline-flex items-center justify-center gap-2 rounded-2xl bg-brand-gradient px-6 py-3 font-extrabold text-white shadow-lg shadow-orange-400/40 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-orange-400/50 active:translate-y-0 active:scale-95 disabled:opacity-60";
export const btnGhost = "inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-brand bg-white/60 px-6 py-3 font-extrabold text-brand backdrop-blur transition duration-300 hover:-translate-y-1 hover:bg-brand hover:text-white active:scale-95";
export const input = "w-full rounded-2xl border-2 border-orange-100 bg-white px-4 py-3 font-semibold outline-none transition duration-200 placeholder:text-stone-400 focus:-translate-y-0.5 focus:border-brand focus:shadow-lg focus:shadow-orange-200/60";
export const card = "rounded-[2rem] bg-white shadow-[0_10px_30px_-12px_rgba(120,70,20,0.28)]";

const ESTADOS: Record<string, { t: string; c: string }> = {
  abierta: { t: "Abierta", c: "bg-mint-soft text-emerald-800" },
  asignada: { t: "Asignada", c: "bg-sky-100 text-sky-800" },
  completada: { t: "Completada", c: "bg-brand-soft text-orange-800" },
  cancelada: { t: "Cancelada", c: "bg-stone-200 text-stone-600" },
  pendiente: { t: "Pendiente", c: "bg-amber-100 text-amber-800" },
  aceptada: { t: "Aceptada", c: "bg-mint-soft text-emerald-800" },
  rechazada: { t: "Rechazada", c: "bg-stone-200 text-stone-600" },
};
export function EstadoPill({ estado }: { estado: string }) {
  const e = ESTADOS[estado] ?? ESTADOS.abierta;
  return <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${e.c}`}>{e.t}</span>;
}
