import Image from "next/image";
import { Star } from "lucide-react";
import { insignias, type Insignia } from "@/lib/utils";

export function Photo({ src, alt, className = "", emoji = "🐶", sizes = "(max-width: 768px) 100vw, 400px", priority = false }: {
  src?: string | null; alt: string; className?: string; emoji?: string; sizes?: string; priority?: boolean;
}) {
  return (
    <div className={`relative overflow-hidden bg-brand-soft ${className}`}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover transition duration-500 group-hover:scale-105" />
      ) : (
        <div className="grid h-full w-full place-items-center text-6xl">{emoji}</div>
      )}
    </div>
  );
}

export function Avatar({ src, name, size = 40, ring = "ring-brand" }: { src?: string | null; name: string; size?: number; ring?: string }) {
  return (
    <span
      className={`relative inline-block shrink-0 overflow-hidden rounded-full bg-brand-soft ring-2 ring-offset-2 ring-offset-cream ${ring}`}
      style={{ width: size, height: size }}
    >
      {src ? (
        <Image src={src} alt={name} fill sizes={`${size}px`} className="object-cover" />
      ) : (
        <span className="grid h-full w-full place-items-center font-black text-brand" style={{ fontSize: size * 0.45 }}>
          {name.slice(0, 1).toUpperCase()}
        </span>
      )}
    </span>
  );
}

export function Stars({ value, count, size = 16 }: { value: number; count?: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm font-bold">
      <Star className="fill-amber-400 text-amber-400" style={{ width: size, height: size }} />
      {count === 0 || !value ? <span className="text-muted">Nuevo</span> : <>{Number(value).toFixed(1)}{count !== undefined && <span className="font-semibold text-muted">({count})</span>}</>}
    </span>
  );
}

export function Badge({ b }: { b: Insignia }) {
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold ${b.color}`}>{b.emoji} {b.etiqueta}</span>;
}

export function Badges({ p }: { p: Parameters<typeof insignias>[0] }) {
  return <div className="flex flex-wrap gap-1.5">{insignias(p).map((b) => <Badge key={b.id} b={b} />)}</div>;
}

export function Vacio({ emoji, titulo, texto, children }: { emoji: string; titulo: string; texto?: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-3xl border-2 border-dashed border-orange-200 bg-white/60 px-6 py-14 text-center">
      <div className="animate-float text-6xl">{emoji}</div>
      <h3 className="mt-3 text-xl font-black">{titulo}</h3>
      {texto && <p className="mx-auto mt-1 max-w-sm text-muted">{texto}</p>}
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}

export const btn = "inline-flex items-center justify-center gap-2 rounded-2xl bg-brand px-6 py-3 font-extrabold text-white shadow-lg shadow-orange-300/40 transition hover:-translate-y-0.5 hover:bg-brand-dark active:translate-y-0 disabled:opacity-60";
export const btnGhost = "inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-brand px-6 py-3 font-extrabold text-brand transition hover:bg-brand-soft";
export const input = "w-full rounded-2xl border-2 border-orange-100 bg-white px-4 py-3 font-semibold outline-none transition focus:border-brand";
export const card = "rounded-3xl bg-white shadow-[0_6px_24px_-10px_rgba(120,70,20,0.25)]";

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
