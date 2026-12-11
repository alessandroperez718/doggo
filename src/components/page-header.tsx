import type { LucideIcon } from "lucide-react";

export function PageHeader({ icon: Icon, titulo, texto, children }: { icon: LucideIcon; titulo: string; texto?: string; children?: React.ReactNode }) {
  return (
    <div className="animate-pop-in relative overflow-hidden rounded-[2.5rem] bg-brand-gradient px-6 py-8 text-white shadow-xl shadow-orange-400/30 md:px-10 md:py-10">
      <div className="animate-blob absolute -right-16 -top-20 size-64 bg-white/20" />
      <div className="animate-blob absolute -bottom-24 left-1/2 size-56 bg-amber-200/25 [animation-delay:3s]" />
      <div className="relative flex flex-wrap items-center gap-5">
        <span className="animate-float grid size-16 shrink-0 place-items-center rounded-3xl bg-white/25 backdrop-blur"><Icon className="size-8" /></span>
        <div className="min-w-0 flex-1">
          <h1 className="text-4xl font-black leading-tight md:text-5xl">{titulo}</h1>
          {texto && <p className="mt-1 max-w-xl text-lg font-semibold text-white/90">{texto}</p>}
        </div>
        {children}
      </div>
    </div>
  );
}
