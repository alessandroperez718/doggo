import Link from "next/link";
import { PawPrint } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Avatar } from "@/components/ui";
import { Notificaciones } from "@/components/notificaciones";
import { SalirBoton } from "@/components/salir-boton";
import { NavDesktop, NavMovil } from "@/components/nav-links";

export async function NavBar() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: yo } = user ? await supabase.from("perfiles").select("nombre, foto_url").eq("id", user.id).maybeSingle() : { data: null };

  return (
    <>
      {user && <Notificaciones />}
      <header className="sticky top-0 z-40 px-3 pt-3">
        <div className="mx-auto flex max-w-6xl items-center justify-between rounded-full border border-white/70 bg-white/80 px-4 py-2 shadow-lg shadow-orange-900/10 backdrop-blur-xl">
          <Link href="/" className="group flex items-center gap-2 text-2xl font-black">
            <span className="grid size-10 place-items-center rounded-full bg-brand-gradient text-white shadow-md shadow-orange-300/60 transition group-hover:rotate-12"><PawPrint className="size-5" /></span>
            <span className="text-gradient">Doggo</span>
          </Link>
          {user && <NavDesktop />}
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <Link href="/mascotas" className="hidden rounded-full px-3 py-2 text-sm font-extrabold text-muted transition hover:bg-brand-soft hover:text-brand lg:block">Mis mascotas</Link>
                <Link href="/perfil"><Avatar src={yo?.foto_url} name={yo?.nombre ?? "?"} size={38} /></Link>
                <SalirBoton />
              </>
            ) : (
              <>
                <Link href="/login" className="rounded-full px-4 py-2 font-extrabold text-muted transition hover:bg-brand-soft hover:text-brand">Entrar</Link>
                <Link href="/registro" className="btn-shine rounded-full bg-brand-gradient px-5 py-2.5 font-extrabold text-white shadow-lg shadow-orange-400/40 transition hover:-translate-y-0.5">Unirme</Link>
              </>
            )}
          </div>
        </div>
      </header>
      {user && <NavMovil />}
    </>
  );
}
