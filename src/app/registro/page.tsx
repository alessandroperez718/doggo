"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { AuthShell } from "@/components/auth-shell";
import { PhotoPicker } from "@/components/photo-picker";
import { subirFoto } from "@/lib/upload";
import { COLONIAS } from "@/lib/utils";
import { btn, input } from "@/components/ui";

export default function Registro() {
  const router = useRouter();
  const [f, setF] = useState({ nombre: "", colonia: COLONIAS[0], email: "", password: "" });
  const [foto, setFoto] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState("");
  const [cargando, setCargando] = useState(false);

  async function registrar(e: React.FormEvent) {
    e.preventDefault();
    setCargando(true); setError("");
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: f.email, password: f.password,
      options: { data: { nombre: f.nombre.trim(), colonia: f.colonia } },
    });
    if (error) { setError(error.message.includes("registered") ? "Ese correo ya tiene cuenta" : error.message); setCargando(false); return; }
    if (!data.session || !data.user) { setAviso("¡Listo! Revisa tu correo para confirmar tu cuenta y luego entra."); setCargando(false); return; }
    if (foto) {
      try {
        const url = await subirFoto(supabase, data.user.id, foto, "perfil");
        await supabase.from("perfiles").update({ foto_url: url }).eq("id", data.user.id);
      } catch { /* la foto se puede subir después */ }
    }
    router.replace("/mascotas");
    router.refresh();
  }

  return (
    <AuthShell titulo="Únete a Doggo" subtitulo="Dueño o paseador, con la misma cuenta." pie={<>¿Ya tienes cuenta? <Link href="/login" className="text-brand underline">Entra</Link></>}>
      <form onSubmit={registrar} className="space-y-3">
        <div className="flex justify-center"><PhotoPicker round label="Tu foto" onChange={setFoto} /></div>
        <input className={input} placeholder="Tu nombre" required maxLength={60} value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} />
        <select className={input} value={f.colonia} onChange={(e) => setF({ ...f, colonia: e.target.value })}>
          {COLONIAS.map((c) => <option key={c}>{c}</option>)}
        </select>
        <input className={input} type="email" placeholder="Correo" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <input className={input} type="password" placeholder="Contraseña (mín. 6 caracteres)" minLength={6} required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-bold text-red-600">{error}</p>}
        {aviso && <p className="rounded-xl bg-mint-soft px-3 py-2 text-sm font-bold text-emerald-800">{aviso}</p>}
        <button className={`${btn} w-full`} disabled={cargando}>{cargando ? "Creando cuenta…" : "Crear cuenta"}</button>
      </form>
    </AuthShell>
  );
}
