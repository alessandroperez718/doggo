"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { btn, btnGhost, input } from "@/components/ui";
import { lanzarConfeti } from "@/lib/confetti";

export function Postularse({ solicitudId, userId, yaPostulado }: { solicitudId: string; userId: string; yaPostulado: string | null }) {
  const router = useRouter();
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function postular() {
    setCargando(true); setError("");
    const { error } = await createClient().from("postulaciones").insert({ solicitud_id: solicitudId, paseador_id: userId, mensaje: mensaje.trim() || null });
    if (error) setError(error.code === "23505" ? "Ya te postulaste" : "No se pudo enviar tu postulación");
    else lanzarConfeti(50);
    setCargando(false);
    router.refresh();
  }
  async function retirar() {
    setCargando(true);
    await createClient().from("postulaciones").delete().eq("id", yaPostulado!);
    setCargando(false);
    router.refresh();
  }

  if (yaPostulado) return (
    <div className="space-y-3 rounded-3xl bg-mint-soft p-5 text-center">
      <p className="text-lg font-black text-emerald-800">¡Ya te postulaste! Te avisaremos si te aceptan.</p>
      <button onClick={retirar} disabled={cargando} className="text-sm font-bold text-emerald-900 underline">Retirar postulación</button>
    </div>
  );
  return (
    <div className="space-y-3">
      <textarea className={input} rows={2} maxLength={300} placeholder="Mensaje opcional: preséntate y cuéntale por qué eres buen paseador" value={mensaje} onChange={(e) => setMensaje(e.target.value)} />
      {error && <p className="text-sm font-bold text-red-600">{error}</p>}
      <button onClick={postular} disabled={cargando} className={`${btn} w-full py-4 text-xl`}>{cargando ? "Enviando…" : "¡Yo puedo!"}</button>
    </div>
  );
}

export function AceptarBoton({ postulacionId }: { postulacionId: string }) {
  const router = useRouter();
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  return (
    <div>
      <button disabled={cargando} className={btn} onClick={async () => {
        setCargando(true);
        const { error } = await createClient().rpc("aceptar_postulacion", { p_postulacion: postulacionId });
        if (error) setError(error.message); else lanzarConfeti();
        setCargando(false);
        router.refresh();
      }}>{cargando ? "Aceptando…" : "Aceptar"}</button>
      {error && <p className="text-sm font-bold text-red-600">{error}</p>}
    </div>
  );
}

export function EstadoBotones({ solicitudId, estado }: { solicitudId: string; estado: string }) {
  const router = useRouter();
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  async function llamar(fn: "completar_solicitud" | "cancelar_solicitud") {
    if (fn === "cancelar_solicitud" && !confirm("¿Cancelar esta solicitud?")) return;
    setCargando(true);
    const { error } = await createClient().rpc(fn, { p_solicitud: solicitudId });
    if (error) setError(error.message); else if (fn === "completar_solicitud") lanzarConfeti(120);
    setCargando(false);
    router.refresh();
  }
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-3">
        {estado === "asignada" && <button disabled={cargando} onClick={() => llamar("completar_solicitud")} className={btn}>Marcar como completada</button>}
        {(estado === "abierta" || estado === "asignada") && <button disabled={cargando} onClick={() => llamar("cancelar_solicitud")} className={btnGhost}>Cancelar solicitud</button>}
      </div>
      {error && <p className="text-sm font-bold text-red-600">{error}</p>}
    </div>
  );
}
