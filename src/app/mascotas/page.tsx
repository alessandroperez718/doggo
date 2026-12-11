import { Bone, Dog } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { createClient } from "@/lib/supabase/server";
import { NuevaMascota } from "@/components/nueva-mascota";
import { PetCard } from "@/components/pet-card";
import { Vacio } from "@/components/ui";
import type { Mascota } from "@/lib/types";

export const metadata = { title: "Mis mascotas · Doggo" };

export default async function Mascotas() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data } = await supabase.from("mascotas").select("*").eq("dueno_id", user!.id).order("creado_en", { ascending: false });
  const mascotas = (data ?? []) as Mascota[];
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-5 py-8">
      <PageHeader icon={Dog} titulo="Mis mascotas" texto="Regístralas con foto y notas para que los paseadores sepan todo." />
      <NuevaMascota userId={user!.id} />
      {mascotas.length === 0 ? (
        <Vacio icon={Bone} titulo="Aún no tienes mascotas" texto="Agrega a tu peludo para poder publicar solicitudes de paseo." />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{mascotas.map((m) => <PetCard key={m.id} m={m} />)}</div>
      )}
    </div>
  );
}
