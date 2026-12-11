"use client";
import { useEffect, useMemo, useState } from "react";
import { Dog, Home, MapPin, SearchX } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { conDuenos, type SolicitudFull } from "@/lib/queries";
import { RequestCard } from "@/components/request-card";
import { Vacio } from "@/components/ui";
import { COLONIAS } from "@/lib/utils";
import type { Mascota, Solicitud } from "@/lib/types";

const chip = (on: boolean) => `inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-extrabold whitespace-nowrap transition duration-300 hover:-translate-y-0.5 active:scale-95 ${on ? "bg-brand-gradient text-white shadow-lg shadow-orange-300/50 scale-105" : "bg-white text-muted shadow-sm hover:bg-brand-soft hover:text-brand"}`;

export function ExplorarClient({ inicial, miId }: { inicial: SolicitudFull[]; miId: string }) {
  const [items, setItems] = useState(inicial);
  const [nuevas, setNuevas] = useState<Set<string>>(new Set());
  const [colonia, setColonia] = useState("");
  const [tipo, setTipo] = useState("");
  const [orden, setOrden] = useState<"reciente" | "pago">("reciente");

  useEffect(() => {
    const supabase = createClient();
    const canal = supabase.channel("solicitudes-nuevas")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "solicitudes" }, async (payload) => {
        const row = payload.new as Solicitud;
        const { data: m } = await supabase.from("mascotas").select("*").eq("id", row.mascota_id).single();
        if (!m) return;
        const [full] = await conDuenos(supabase, [{ ...row, mascota: m as Mascota }]);
        setItems((prev) => (prev.some((p) => p.id === full.id) ? prev : [full, ...prev]));
        setNuevas((prev) => new Set(prev).add(full.id));
      })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "solicitudes" }, (payload) => {
        const row = payload.new as Solicitud;
        if (row.estado !== "abierta") setItems((prev) => prev.filter((p) => p.id !== row.id));
      })
      .subscribe();
    return () => { supabase.removeChannel(canal); };
  }, []);

  const lista = useMemo(() => {
    const l = items.filter((s) => s.dueno_id !== miId || true).filter((s) => (!colonia || s.colonia === colonia) && (!tipo || s.tipo === tipo));
    return [...l].sort((a, b) => orden === "pago" ? b.pago_mxn - a.pago_mxn : +new Date(b.creado_en) - +new Date(a.creado_en));
  }, [items, colonia, tipo, orden, miId]);

  return (
    <div className="space-y-5">
      <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
        <button className={chip(!colonia)} onClick={() => setColonia("")}><MapPin className="size-4" />Todas las colonias</button>
        {COLONIAS.map((c) => <button key={c} className={chip(colonia === c)} onClick={() => setColonia(c)}>{c}</button>)}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button className={chip(!tipo)} onClick={() => setTipo("")}>Todo</button>
        <button className={chip(tipo === "paseo")} onClick={() => setTipo("paseo")}><Dog className="size-4" />Paseos</button>
        <button className={chip(tipo === "cuidado")} onClick={() => setTipo("cuidado")}><Home className="size-4" />Cuidado</button>
        <select value={orden} onChange={(e) => setOrden(e.target.value as "reciente" | "pago")} className="ml-auto rounded-full bg-white px-4 py-2 text-sm font-extrabold text-muted shadow-sm outline-none transition hover:shadow-md">
          <option value="reciente">Más recientes</option>
          <option value="pago">Mejor pago</option>
        </select>
      </div>
      {lista.length === 0 ? (
        <Vacio icon={SearchX} titulo="Nada por aquí todavía" texto="Prueba otra colonia o vuelve en un rato: las solicitudes nuevas aparecen solas." />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {lista.map((s, i) => <div key={s.id} style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }} className="animate-pop-in"><RequestCard s={s} nueva={nuevas.has(s.id)} /></div>)}
        </div>
      )}
    </div>
  );
}
