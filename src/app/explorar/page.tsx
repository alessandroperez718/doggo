import { Search } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { createClient } from "@/lib/supabase/server";
import { solicitudesAbiertas } from "@/lib/queries";
import { ExplorarClient } from "@/components/explorar-client";

export const metadata = { title: "Explorar · Doggo" };

export default async function Explorar() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const inicial = await solicitudesAbiertas(supabase);
  return (
    <div className="mx-auto max-w-6xl space-y-5 px-5 py-8">
      <PageHeader icon={Search} titulo="Explorar solicitudes" texto="Vecinos que necesitan una mano con su peludo. Las nuevas aparecen en vivo." />
      <ExplorarClient inicial={inicial} miId={user!.id} />
    </div>
  );
}
