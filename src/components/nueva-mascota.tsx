"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { PhotoPicker } from "@/components/photo-picker";
import { subirFoto } from "@/lib/upload";
import { btn, card, input } from "@/components/ui";

export function NuevaMascota({ userId }: { userId: string }) {
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  const [f, setF] = useState({ nombre: "", raza: "", tamano: "mediano", edad: "", notas: "" });
  const [foto, setFoto] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    setCargando(true); setError("");
    const supabase = createClient();
    try {
      const foto_url = foto ? await subirFoto(supabase, userId, foto, "mascota") : null;
      const { error } = await supabase.from("mascotas").insert({
        dueno_id: userId, nombre: f.nombre.trim(), especie: "perro", raza: f.raza.trim() || null,
        tamano: f.tamano, edad_anios: f.edad ? Number(f.edad) : null, notas: f.notas.trim() || null, foto_url,
      });
      if (error) throw error;
      setF({ nombre: "", raza: "", tamano: "mediano", edad: "", notas: "" }); setFoto(null); setAbierto(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo guardar");
    }
    setCargando(false);
  }

  if (!abierto) return <button className={btn} onClick={() => setAbierto(true)}><Plus /> Agregar mascota</button>;
  return (
    <form onSubmit={guardar} className={`${card} animate-pop-in space-y-3 p-5`}>
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        <PhotoPicker label="Foto" onChange={setFoto} />
        <div className="w-full space-y-3">
          <input className={input} placeholder="Nombre (ej. Rocky)" required maxLength={40} value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} />
          <input className={input} placeholder="Raza (ej. Labrador)" value={f.raza} onChange={(e) => setF({ ...f, raza: e.target.value })} />
          <div className="flex gap-3">
            <select className={input} value={f.tamano} onChange={(e) => setF({ ...f, tamano: e.target.value })}>
              <option value="chico">Chico</option><option value="mediano">Mediano</option><option value="grande">Grande</option>
            </select>
            <input className={input} type="number" min={0} max={30} placeholder="Edad (años)" value={f.edad} onChange={(e) => setF({ ...f, edad: e.target.value })} />
          </div>
        </div>
      </div>
      <textarea className={input} rows={3} maxLength={500} placeholder="Notas: carácter, cuidados, si jala la correa…" value={f.notas} onChange={(e) => setF({ ...f, notas: e.target.value })} />
      {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-bold text-red-600">{error}</p>}
      <div className="flex gap-3">
        <button className={btn} disabled={cargando}>{cargando ? "Guardando…" : "Guardar mascota"}</button>
        <button type="button" className="font-bold text-muted" onClick={() => setAbierto(false)}>Cancelar</button>
      </div>
    </form>
  );
}
