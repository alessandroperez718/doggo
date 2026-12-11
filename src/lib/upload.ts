import type { SupabaseClient } from "@supabase/supabase-js";

export async function subirFoto(supabase: SupabaseClient, userId: string, file: File, carpeta = "fotos") {
  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const path = `${userId}/${carpeta}-${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("fotos").upload(path, file, { contentType: file.type });
  if (error) throw error;
  return supabase.storage.from("fotos").getPublicUrl(path).data.publicUrl;
}
