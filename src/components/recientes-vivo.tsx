"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Banknote, Clock, MapPin, PawPrint } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Photo, Vacio, card } from "@/components/ui";
import { duracion, fechaCorta, mxn } from "@/lib/utils";

export type Reciente = { id: string; titulo: string; tipo: string; colonia: string; fecha_hora: string; duracion_min: number; pago_mxn: number; mascota: string; mascota_foto: string | null };

export function RecientesVivo({ inicial, logueado }: { inicial: Reciente[]; logueado: boolean }) {
  const [items, setItems] = useState(inicial);
  const [nuevas, setNuevas] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!logueado) return;
    const supabase = createClient();
    const refrescar = async () => {
      const { data } = await supabase.rpc("home_publico");
      const nuevos = ((data?.recientes ?? []) as Reciente[]);
      setItems((prev) => {
        const viejos = new Set(prev.map((p) => p.id));
        setNuevas((n) => new Set([...n, ...nuevos.filter((x) => !viejos.has(x.id)).map((x) => x.id)]));
        return nuevos;
      });
    };
    const canal = supabase.channel("home-recientes")
      .on("postgres_changes", { event: "*", schema: "public", table: "solicitudes" }, refrescar)
      .subscribe();
    return () => { supabase.removeChannel(canal); };
  }, [logueado]);

  if (!items.length) return <Vacio icon={PawPrint} titulo="Aún no hay solicitudes" texto="Sé el primero en publicar una." />;
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((s) => (
        <Link key={s.id} href={logueado ? `/solicitud/${s.id}` : "/registro"} className={`${card} card-lift group animate-pop-in flex gap-3 overflow-hidden p-3 ${nuevas.has(s.id) ? "ring-4 ring-mint" : ""}`}>
          <Photo src={s.mascota_foto} alt={s.mascota} className="size-28 shrink-0 rounded-2xl" sizes="112px" />
          <div className="min-w-0 space-y-1 text-sm font-semibold text-muted">
            <p className="truncate text-base font-black text-ink">{s.titulo}</p>
            <p className="flex items-center gap-1"><MapPin className="size-4 text-brand" />{s.colonia}</p>
            <p className="flex items-center gap-1"><Clock className="size-4 text-brand" />{fechaCorta(s.fecha_hora)} · {duracion(s.duracion_min)}</p>
            <p className="flex items-center gap-1 text-emerald-700"><Banknote className="size-4" />{mxn(s.pago_mxn)} en efectivo</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
