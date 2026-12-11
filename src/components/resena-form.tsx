"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { btn, input } from "@/components/ui";
import { lanzarConfeti } from "@/lib/confetti";

export function StarInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button type="button" key={n} onMouseEnter={() => setHover(n)} onClick={() => onChange(n)} aria-label={`${n} estrellas`}
          className="transition-transform hover:scale-125 active:scale-90">
          <Star className={`size-10 transition-colors ${(hover || value) >= n ? "fill-amber-400 text-amber-400" : "text-orange-200"}`} />
        </button>
      ))}
    </div>
  );
}

export function ResenaForm({ solicitudId, autorId, destinatarioId, nombre }: { solicitudId: string; autorId: string; destinatarioId: string; nombre: string }) {
  const router = useRouter();
  const [estrellas, setEstrellas] = useState(0);
  const [comentario, setComentario] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (!estrellas) { setError("Elige de 1 a 5 estrellas"); return; }
    setCargando(true); setError("");
    const { error } = await createClient().from("resenas").insert({ solicitud_id: solicitudId, autor_id: autorId, destinatario_id: destinatarioId, estrellas, comentario: comentario.trim() || null });
    if (error) setError("No se pudo guardar tu reseña");
    else lanzarConfeti(70);
    setCargando(false);
    router.refresh();
  }

  return (
    <form onSubmit={enviar} className="space-y-3 rounded-3xl bg-brand-soft p-5">
      <h3 className="text-lg font-black">Califica a {nombre}</h3>
      <StarInput value={estrellas} onChange={setEstrellas} />
      <textarea className={input} rows={2} maxLength={400} placeholder="Cuéntanos cómo te fue (opcional)" value={comentario} onChange={(e) => setComentario(e.target.value)} />
      {error && <p className="text-sm font-bold text-red-600">{error}</p>}
      <button className={btn} disabled={cargando}>{cargando ? "Enviando…" : "Enviar reseña"}</button>
    </form>
  );
}
