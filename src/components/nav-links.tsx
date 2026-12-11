"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, PlusCircle, Footprints, User } from "lucide-react";

const items = [
  { href: "/", label: "Inicio", icon: Home },
  { href: "/explorar", label: "Explorar", icon: Search },
  { href: "/publicar", label: "Publicar", icon: PlusCircle },
  { href: "/mis-paseos", label: "Mis paseos", icon: Footprints },
  { href: "/perfil", label: "Perfil", icon: User },
];
const activo = (path: string, href: string) => (href === "/" ? path === "/" : path.startsWith(href));

export function NavDesktop() {
  const path = usePathname();
  return (
    <nav className="hidden items-center gap-1 md:flex">
      {items.map(({ href, label, icon: Icon }) => (
        <Link key={href} href={href}
          className={`flex items-center gap-2 rounded-full px-4 py-2 font-extrabold transition duration-300 ${activo(path, href) ? "bg-brand-gradient text-white shadow-md shadow-orange-300/50" : "text-muted hover:bg-brand-soft hover:text-brand"}`}>
          <Icon className="size-4" />{label}
        </Link>
      ))}
    </nav>
  );
}

export function NavMovil() {
  const path = usePathname();
  return (
    <nav className="fixed inset-x-3 bottom-3 z-40 rounded-[2rem] border border-white/60 bg-white/85 shadow-2xl shadow-orange-900/20 backdrop-blur-xl md:hidden">
      <ul className="flex justify-around px-2 py-2">
        {items.map(({ href, label, icon: Icon }) => {
          const on = activo(path, href);
          return (
            <li key={href}>
              <Link href={href} className={`flex flex-col items-center gap-0.5 rounded-2xl px-3 py-1.5 text-[11px] font-extrabold transition duration-300 ${on ? "bg-brand-gradient text-white shadow-lg shadow-orange-300/60 -translate-y-2 scale-110" : "text-muted"}`}>
                <Icon className="size-5" />{label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
