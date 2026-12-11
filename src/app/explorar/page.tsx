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
      <div>
        <h1 className="text-4xl font-black">Explorar solicitudes 🐾</h1>
        <p className="text-muted">Vecinos que necesitan una mano con su peludo. Las nuevas aparecen en vivo.</p>
      </div>
      <ExplorarClient inicial={inicial} miId={user!.id} />
    </div>
  );
}
