import Link from "next/link";
import { Dog, Megaphone } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { createClient } from "@/lib/supabase/server";
import { PublicarForm } from "@/components/publicar-form";
import { Vacio, btn } from "@/components/ui";
import type { Mascota, PerfilRating } from "@/lib/types";

export const metadata = { title: "Publicar solicitud · Doggo" };

export default async function Publicar() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const [{ data: m }, { data: yo }] = await Promise.all([
    supabase.from("mascotas").select("*").eq("dueno_id", user!.id).order("creado_en"),
    supabase.from("perfiles_con_rating").select("*").eq("id", user!.id).single(),
  ]);
  const mascotas = (m ?? []) as Mascota[];
  return (
    <div className="mx-auto max-w-6xl space-y-5 px-5 py-8">
      <PageHeader icon={Megaphone} titulo="Publicar solicitud" texto="Cuéntanos qué necesitas y tus vecinos se postulan en minutos." />
      {mascotas.length === 0 ? (
        <Vacio icon={Dog} titulo="Primero registra a tu mascota" texto="Necesitamos su foto y notas para que los paseadores la conozcan.">
          <Link href="/mascotas" className={btn}>Agregar mascota</Link>
        </Vacio>
      ) : (
        <PublicarForm mascotas={mascotas} yo={yo as PerfilRating} userId={user!.id} />
      )}
    </div>
  );
}
