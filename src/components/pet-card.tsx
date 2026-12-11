import { StickyNote } from "lucide-react";
import { Photo, card } from "@/components/ui";
import type { Mascota } from "@/lib/types";

export function PetCard({ m, children }: { m: Mascota; children?: React.ReactNode }) {
  return (
    <article className={`${card} card-lift group animate-pop-in overflow-hidden`}>
      <Photo src={m.foto_url} alt={m.nombre} className="aspect-[4/3]" />
      <div className="p-4">
        <h3 className="text-xl font-black">{m.nombre}</h3>
        <p className="text-sm font-semibold text-muted">
          {[m.raza, m.tamano && `Tamaño ${m.tamano}`, m.edad_anios != null && `${m.edad_anios} ${m.edad_anios === 1 ? "año" : "años"}`].filter(Boolean).join(" · ")}
        </p>
        {m.notas && <p className="mt-3 flex gap-2 rounded-2xl bg-cream-2 p-3 text-sm"><StickyNote className="mt-0.5 size-4 shrink-0 text-brand" />{m.notas}</p>}
        {children}
      </div>
    </article>
  );
}
