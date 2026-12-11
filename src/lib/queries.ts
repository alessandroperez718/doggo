import type { SupabaseClient } from "@supabase/supabase-js";
import type { Mascota, PerfilRating, Solicitud } from "@/lib/types";

export type SolicitudFull = Solicitud & { mascota: Mascota; dueno: PerfilRating | null };

const SEL = "*, mascota:mascotas(*)";

export async function conDuenos(supabase: SupabaseClient, rows: (Solicitud & { mascota: Mascota })[]): Promise<SolicitudFull[]> {
  const ids = [...new Set(rows.map((r) => r.dueno_id))];
  if (!ids.length) return [];
  const { data } = await supabase.from("perfiles_con_rating").select("*").in("id", ids);
  const mapa = new Map((data as PerfilRating[] | null)?.map((p) => [p.id, p]));
  return rows.map((r) => ({ ...r, dueno: mapa.get(r.dueno_id) ?? null }));
}

export async function solicitudesAbiertas(supabase: SupabaseClient): Promise<SolicitudFull[]> {
  const { data } = await supabase.from("solicitudes").select(SEL).eq("estado", "abierta").gte("fecha_hora", new Date(Date.now() - 86400000).toISOString()).order("creado_en", { ascending: false }).limit(100);
  return conDuenos(supabase, (data ?? []) as never);
}

export async function solicitudPorId(supabase: SupabaseClient, id: string): Promise<SolicitudFull | null> {
  const { data } = await supabase.from("solicitudes").select(SEL).eq("id", id).maybeSingle();
  if (!data) return null;
  return (await conDuenos(supabase, [data as never]))[0];
}
