import { Quote, Star } from "lucide-react";
import { Avatar } from "@/components/ui";

export type ResenaPublica = { id: string; estrellas: number; comentario: string; autor: string; autor_foto: string | null; para: string };

function Tarjeta({ r }: { r: ResenaPublica }) {
  return (
    <figure className="relative flex w-80 shrink-0 flex-col gap-4 rounded-[2rem] bg-white p-6 shadow-[0_10px_30px_-12px_rgba(120,70,20,0.28)] transition duration-300 hover:-translate-y-2 hover:shadow-xl hover:shadow-orange-300/40">
      <Quote className="absolute right-5 top-5 size-10 fill-brand-soft text-brand-soft" />
      <div className="flex gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} className={`size-5 ${i < r.estrellas ? "fill-amber-400 text-amber-400" : "text-orange-100"}`} />
        ))}
      </div>
      <blockquote className="relative line-clamp-4 text-lg font-semibold leading-snug">“{r.comentario}”</blockquote>
      <figcaption className="mt-auto flex items-center gap-3">
        <Avatar src={r.autor_foto} name={r.autor} size={44} />
        <div className="min-w-0">
          <p className="truncate font-black">{r.autor}</p>
          <p className="truncate text-sm font-semibold text-muted">Sobre {r.para}</p>
        </div>
      </figcaption>
    </figure>
  );
}

export function CarruselResenas({ resenas }: { resenas: ResenaPublica[] }) {
  if (resenas.length < 3) return null;
  return (
    <div className="group relative overflow-hidden py-4 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
      <div className="animate-marquee flex w-max gap-5 [animation-duration:60s] group-hover:[animation-play-state:paused]">
        {[...resenas, ...resenas].map((r, i) => <Tarjeta key={`${r.id}-${i}`} r={r} />)}
      </div>
    </div>
  );
}
