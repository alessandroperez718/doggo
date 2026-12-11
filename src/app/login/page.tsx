"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { AuthShell } from "@/components/auth-shell";
import { btn, input } from "@/components/ui";

function Form() {
  const router = useRouter();
  const sp = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setCargando(true); setError("");
    const { error } = await createClient().auth.signInWithPassword({ email, password });
    if (error) { setError("Correo o contraseña incorrectos"); setCargando(false); return; }
    router.replace(sp.get("siguiente")?.startsWith("/") ? sp.get("siguiente")! : "/explorar");
    router.refresh();
  }

  return (
    <AuthShell titulo="¡Qué bueno verte!" subtitulo="Entra para ver quién necesita un paseo hoy." pie={<>¿Aún no tienes cuenta? <Link href="/registro" className="text-brand underline">Regístrate</Link></>}>
      <form onSubmit={entrar} className="space-y-3">
        <input className={input} type="email" placeholder="Correo" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className={input} type="password" placeholder="Contraseña" required value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-bold text-red-600">{error}</p>}
        <button className={`${btn} w-full`} disabled={cargando}>{cargando ? "Entrando…" : "Entrar"}</button>
      </form>
    </AuthShell>
  );
}

export default function Login() {
  return <Suspense><Form /></Suspense>;
}
