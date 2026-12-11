import Link from "next/link";
import { Clock, MapPin, CalendarDays, Banknote } from "lucide-react";
import { Avatar, Photo, Stars, card } from "@/components/ui";
import { duracion, fechaCorta, mxn } from "@/lib/utils";
import type { SolicitudFull } from "@/lib/queries";

export function RequestCard({ s, nueva = false }: { s: Pick<SolicitudFull, "id" | "titulo" | "tipo" | "colonia" | "fecha_hora" | "duracion_min" | "pago_mxn" | "mascota" | "dueno">; nueva?: boolean }) {
  return (
    <Link href={`/solicitud/${s.id}`} className={`${card} card-lift group animate-pop-in block overflow-hidden ${nueva ? "ring-4 ring-mint" : ""}`}>
      <div className="relative">
        <Photo src={s.mascota.foto_url} alt={s.mascota.nombre} className="aspect-[4/3]" />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-extrabold text-brand">{s.tipo === "paseo" ? "🦮 Paseo" : "🏠 Cuidado"}</span>
        {nueva && <span className="absolute right-3 top-3 animate-pulse rounded-full bg-mint px-3 py-1 text-xs font-extrabold text-white">¡Nueva!</span>}
        <span className="absolute bottom-3 right-3 rounded-2xl bg-brand px-3 py-1.5 text-sm font-black text-white shadow-lg">{mxn(s.pago_mxn)}</span>
      </div>
      <div className="space-y-2 p-4">
        <div>
          <h3 className="text-lg font-black leading-tight">{s.titulo}</h3>
          <p className="text-sm font-semibold text-muted">{s.mascota.nombre}{s.mascota.raza ? ` · ${s.mascota.raza}` : ""}</p>
        </div>
        <ul className="grid grid-cols-2 gap-1 text-sm font-semibold text-muted">
          <li className="flex items-center gap-1"><MapPin className="size-4 text-brand" />{s.colonia}</li>
          <li className="flex items-center gap-1"><Clock className="size-4 text-brand" />{duracion(s.duracion_min)}</li>
          <li className="col-span-2 flex items-center gap-1"><CalendarDays className="size-4 text-brand" />{fechaCorta(s.fecha_hora)}</li>
          <li className="col-span-2 flex items-center gap-1 text-emerald-700"><Banknote className="size-4" />Pago en efectivo: {mxn(s.pago_mxn)}</li>
        </ul>
        {s.dueno && (
          <div className="flex items-center gap-2 border-t border-orange-100 pt-3">
            <Avatar src={s.dueno.foto_url} name={s.dueno.nombre} size={32} />
            <span className="text-sm font-bold">{s.dueno.nombre}</span>
            <span className="ml-auto"><Stars value={s.dueno.promedio_dueno} count={s.dueno.resenas_dueno} /></span>
          </div>
        )}
      </div>
    </Link>
  );
}
