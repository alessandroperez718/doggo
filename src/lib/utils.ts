export const COLONIAS = [
  "Roma Norte", "Condesa", "Coyoacán", "Narvarte", "Del Valle", "Polanco",
  "Juárez", "Escandón", "Santa María la Ribera", "Xoco",
];

export function mxn(n: number) {
  return `$${n.toLocaleString("es-MX")} MXN`;
}

export function fechaCorta(iso: string) {
  if (!iso || Number.isNaN(new Date(iso).getTime())) return "Por definir";
  return new Intl.DateTimeFormat("es-MX", {
    weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "America/Mexico_City",
  }).format(new Date(iso));
}

export function hace(iso: string) {
  const diff = (new Date(iso).getTime() - Date.now()) / 1000;
  const rtf = new Intl.RelativeTimeFormat("es-MX", { numeric: "auto" });
  const tramos: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 31536000], ["month", 2592000], ["day", 86400], ["hour", 3600], ["minute", 60],
  ];
  for (const [u, s] of tramos) if (Math.abs(diff) >= s) return rtf.format(Math.round(diff / s), u);
  return "justo ahora";
}

export function duracion(min: number) {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60), m = min % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

export type Insignia = { id: string; etiqueta: string; emoji: string; color: string };

export function insignias(p: {
  promedio_paseador: number; resenas_paseador: number; paseos_completados: number;
  promedio_dueno: number; resenas_dueno: number; paseos_como_dueno: number;
}): Insignia[] {
  const out: Insignia[] = [];
  if (p.promedio_paseador >= 4.8 && p.resenas_paseador >= 3)
    out.push({ id: "estrella", etiqueta: "Paseador estrella", emoji: "⭐", color: "bg-amber-100 text-amber-800" });
  if (p.paseos_completados >= 10)
    out.push({ id: "veterano", etiqueta: "Veterano", emoji: "🏅", color: "bg-mint-soft text-emerald-800" });
  if (p.promedio_dueno >= 4.8 && p.resenas_dueno >= 3)
    out.push({ id: "dueno", etiqueta: "Dueño confiable", emoji: "💚", color: "bg-sky-100 text-sky-800" });
  if (p.paseos_completados + p.paseos_como_dueno === 0)
    out.push({ id: "nuevo", etiqueta: "Nuevo vecino", emoji: "🌱", color: "bg-brand-soft text-orange-800" });
  return out;
}
