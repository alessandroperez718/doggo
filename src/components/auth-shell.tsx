import Image from "next/image";
import Link from "next/link";
import { PawPrint } from "lucide-react";

export function AuthShell({ titulo, subtitulo, children, pie }: { titulo: string; subtitulo: string; children: React.ReactNode; pie: React.ReactNode }) {
  return (
    <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-5xl items-center gap-8 px-5 py-8 md:grid-cols-2">
      <div className="relative hidden aspect-[4/5] overflow-hidden rounded-[3rem] shadow-2xl md:block">
        <Image src="https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=900&q=80" alt="Perro feliz" fill priority sizes="480px" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-orange-900/70 via-transparent" />
        <p className="absolute bottom-6 left-6 right-6 text-3xl font-black leading-tight text-white">Tu doggo nunca camina solo</p>
      </div>
      <div className="animate-pop-in rounded-[2.5rem] border border-white bg-white/90 p-8 shadow-2xl shadow-orange-900/10 backdrop-blur">
        <Link href="/" className="mb-4 flex items-center gap-2 text-xl font-black text-brand"><span className="grid size-9 place-items-center rounded-full bg-brand-gradient text-white"><PawPrint className="size-4" /></span>Doggo</Link>
        <h1 className="text-3xl font-black">{titulo}</h1>
        <p className="mb-5 text-muted">{subtitulo}</p>
        {children}
        <p className="mt-5 text-center text-sm font-semibold text-muted">{pie}</p>
      </div>
    </div>
  );
}
