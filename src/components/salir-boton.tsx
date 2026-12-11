"use client";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function SalirBoton() {
  const router = useRouter();
  return (
    <button aria-label="Salir" title="Salir" className="text-muted transition hover:text-brand" onClick={async () => {
      await createClient().auth.signOut();
      router.replace("/");
      router.refresh();
    }}><LogOut className="size-5" /></button>
  );
}
