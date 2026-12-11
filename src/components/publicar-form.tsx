"use client";
import { useEffect, useState } from "react";
import { Dog, Home, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { RequestCard } from "@/components/request-card";
import { btn, input, Photo } from "@/components/ui";
import { COLONIAS } from "@/lib/utils";
import type { Mascota, PerfilRating } from "@/lib/types";

function manana() {
  const d = new Date(Date.now() + 86400000);
  d.setHours(9, 0, 0, 0);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:00`;
}

export function PublicarForm({ mascotas, yo, userId }: { mascotas: Mascota[]; yo: PerfilRating; userId: string }) {
  const router = useRouter();
  const [mascotaId, setMascotaId] = useState(mascotas[0]?.id ?? "");
  const [f, setF] = useState({ tipo: "paseo" as "paseo" | "cuidado", titulo: "", descripcion: "", fecha: "", duracion: 45, colonia: yo.colonia, pago: 120 });
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  // La fecha por defecto depende de la zona horaria: se fija solo en el cliente para evitar errores de hidratación.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setF((prev) => (prev.fecha ? prev : { ...prev, fecha: manana() })); }, []);
  const mascota = mascotas.find((m) => m.id === mascotaId);

  async function publicar(e: React.FormEvent) {
    e.preventDefault();
    if (!mascota) return;
    if (!f.fecha || new Date(f.fecha) < new Date()) { setError("La fecha debe ser en el futuro"); return; }
    setCargando(true); setError("");
    const { data, error } = await createClient().from("solicitudes").insert({
      dueno_id: userId, mascota_id: mascota.id, tipo: f.tipo, titulo: f.titulo.trim(), descripcion: f.descripcion.trim() || null,
      fecha_hora: f.fecha ? new Date(f.fecha).toISOString() : "", duracion_min: f.duracion, colonia: f.colonia, pago_mxn: f.pago,
    }).select("id").single();
    if (error) { setError(error.message); setCargando(false); return; }
    router.push(`/solicitud/${data.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={publicar} className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="space-y-5">
        <section>
          <h2 className="mb-2 font-black">¿A quién vamos a pasear?</h2>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {mascotas.map((m) => (
              <button type="button" key={m.id} onClick={() => setMascotaId(m.id)}
                className={`group w-32 shrink-0 overflow-hidden rounded-3xl bg-white text-left shadow transition duration-300 ${mascotaId === m.id ? "-translate-y-1 scale-105 ring-4 ring-brand shadow-xl shadow-orange-300/50" : "opacity-80 hover:-translate-y-1 hover:opacity-100"}`}>
                <Photo src={m.foto_url} alt={m.nombre} className="aspect-square" sizes="128px" />
                <p className="px-3 py-2 text-sm font-black">{m.nombre}</p>
              </button>
            ))}
          </div>
        </section>
        <div className="flex gap-2">
          {(["paseo", "cuidado"] as const).map((t) => (
            <button type="button" key={t} onClick={() => setF({ ...f, tipo: t })} className={`flex-1 rounded-2xl px-4 py-3 font-extrabold transition duration-300 hover:-translate-y-0.5 active:scale-95 ${f.tipo === t ? "bg-brand-gradient text-white shadow-lg shadow-orange-300/50" : "bg-white text-muted shadow-sm"}`}>
              <span className="inline-flex items-center justify-center gap-2">{t === "paseo" ? <Dog className="size-5" /> : <Home className="size-5" />}{t === "paseo" ? "Paseo" : "Cuidado"}</span>
            </button>
          ))}
        </div>
        <input className={input} required minLength={3} maxLength={80} placeholder="Título (ej. Paseo matutino por el parque)" value={f.titulo} onChange={(e) => setF({ ...f, titulo: e.target.value })} />
        <textarea className={input} rows={3} maxLength={600} placeholder="Detalles: punto de encuentro (solo colonia, nunca tu dirección), cuidados…" value={f.descripcion} onChange={(e) => setF({ ...f, descripcion: e.target.value })} />
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm font-bold">Fecha y hora<input className={`${input} mt-1`} type="datetime-local" required value={f.fecha} onChange={(e) => setF({ ...f, fecha: e.target.value })} /></label>
          <label className="text-sm font-bold">Duración
            <select className={`${input} mt-1`} value={f.duracion} onChange={(e) => setF({ ...f, duracion: Number(e.target.value) })}>
              {[20, 30, 45, 60, 90, 120, 180, 240].map((d) => <option key={d} value={d}>{d < 60 ? `${d} min` : `${d / 60} h`}</option>)}
            </select>
          </label>
          <label className="text-sm font-bold sm:col-span-2">Colonia
            <select className={`${input} mt-1`} value={f.colonia} onChange={(e) => setF({ ...f, colonia: e.target.value })}>
              {COLONIAS.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
        </div>
        <section>
          <h2 className="mb-2 font-black">Pago en efectivo (MXN)</h2>
          <div className="flex flex-wrap items-center gap-2">
            {[80, 120, 150, 200].map((p) => (
              <button type="button" key={p} onClick={() => setF({ ...f, pago: p })} className={`rounded-full px-4 py-2 font-extrabold transition duration-300 active:scale-95 ${f.pago === p ? "scale-110 bg-mint text-white shadow-lg shadow-emerald-300/50" : "bg-white text-muted shadow-sm hover:bg-mint-soft"}`}>${p}</button>
            ))}
            <input className={`${input} !w-28`} type="number" min={0} max={5000} value={f.pago} onChange={(e) => setF({ ...f, pago: Number(e.target.value) })} />
          </div>
          <p className="mt-1 text-xs font-semibold text-muted">El pago se acuerda y se entrega en efectivo, en persona. No hay pagos en la app.</p>
        </section>
        {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-bold text-red-600">{error}</p>}
        <button className={`${btn} w-full text-lg`} disabled={cargando || !mascota}>{cargando ? "Publicando…" : "Publicar solicitud"}{!cargando && <Send className="size-5" />}</button>
      </div>
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <p className="mb-2 text-sm font-extrabold text-muted">Así se verá:</p>
        {mascota && <RequestCard s={{ id: "x", titulo: f.titulo || "Tu título aquí", tipo: f.tipo, colonia: f.colonia, fecha_hora: f.fecha ? new Date(f.fecha).toISOString() : "", duracion_min: f.duracion, pago_mxn: f.pago, mascota, dueno: yo }} />}
      </aside>
    </form>
  );
}
