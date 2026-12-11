"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, HandHeart, PartyPopper } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { lanzarConfeti } from "@/lib/confetti";

type Toast = { id: string; mensaje: string; tipo: string; solicitud_id: string | null };

export function Notificaciones() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    const supabase = createClient();
    let canal: ReturnType<typeof supabase.channel> | null = null;
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) return;
      canal = supabase.channel("avisos")
        .on("postgres_changes", { event: "INSERT", schema: "public", table: "notificaciones", filter: `usuario_id=eq.${data.user.id}` }, (p) => {
          const t = p.new as Toast;
          setToasts((prev) => [...prev, t]);
          if (t.tipo === "aceptado") lanzarConfeti(110);
          setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== t.id)), 7000);
        })
        .subscribe();
    });
    return () => { if (canal) supabase.removeChannel(canal); };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-50 flex flex-col items-center gap-2 px-3">
      {toasts.map((t) => (
        <Link key={t.id} href={t.solicitud_id ? `/solicitud/${t.solicitud_id}` : "/mis-paseos"}
          className="animate-pop-in pointer-events-auto flex max-w-md items-center gap-3 rounded-3xl border border-white/10 bg-ink/95 px-4 py-3 font-bold text-white shadow-2xl backdrop-blur-xl">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-gradient">{t.tipo === "aceptado" ? <PartyPopper className="size-5" /> : t.tipo === "postulacion" ? <HandHeart className="size-5" /> : <Bell className="size-5" />}</span>
          <span>{t.mensaje}</span>
        </Link>
      ))}
    </div>
  );
}
