"use client";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { conDuenos, type SolicitudFull } from "@/lib/queries";
import { RequestCard } from "@/components/request-card";
import { Vacio } from "@/components/ui";
import { COLONIAS } from "@/lib/utils";
import type { Mascota, Solicitud } from "@/lib/types";

const chip = (on: boolean) => `rounded-full px-4 py-2 text-sm font-extrabold whitespace-nowrap transition ${on ? "bg-brand text-white shadow-md" : "bg-white text-muted hover:bg-brand-soft"}`;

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
        <button className={chip(!colonia)} onClick={() => setColonia("")}>📍 Todas las colonias</button>
        {COLONIAS.map((c) => <button key={c} className={chip(colonia === c)} onClick={() => setColonia(c)}>{c}</button>)}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button className={chip(!tipo)} onClick={() => setTipo("")}>Todo</button>
        <button className={chip(tipo === "paseo")} onClick={() => setTipo("paseo")}>🦮 Paseos</button>
        <button className={chip(tipo === "cuidado")} onClick={() => setTipo("cuidado")}>🏠 Cuidado</button>
        <select value={orden} onChange={(e) => setOrden(e.target.value as "reciente" | "pago")} className="ml-auto rounded-full bg-white px-4 py-2 text-sm font-extrabold text-muted outline-none">
          <option value="reciente">Más recientes</option>
          <option value="pago">Mejor pago</option>
        </select>
      </div>
      {lista.length === 0 ? (
        <Vacio emoji="🔎" titulo="Nada por aquí todavía" texto="Prueba otra colonia o vuelve en un rato: las solicitudes nuevas aparecen solas." />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {lista.map((s) => <RequestCard key={s.id} s={s} nueva={nuevas.has(s.id)} />)}
        </div>
      )}
    </div>
  );
}
