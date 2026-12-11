import Link from "next/link";
import { Home, Search, PlusCircle, Footprints, User } from "lucide-react";

const items = [
  { href: "/", label: "Inicio", icon: Home },
  { href: "/explorar", label: "Explorar", icon: Search },
  { href: "/publicar", label: "Publicar", icon: PlusCircle },
  { href: "/mis-paseos", label: "Mis paseos", icon: Footprints },
  { href: "/perfil", label: "Perfil", icon: User },
];

export function NavBar() {
  return (
    <>
      <header className="sticky top-0 z-40 hidden border-b border-orange-100 bg-cream/90 backdrop-blur md:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <Link href="/" className="flex items-center gap-2 text-2xl font-black text-brand">
            <span className="grid size-9 place-items-center rounded-full bg-brand text-lg text-white">🐾</span>
            Doggo
          </Link>
          <nav className="flex items-center gap-6 font-bold text-muted">
            {items.map((i) => (
              <Link key={i.href} href={i.href} className="transition hover:text-brand">{i.label}</Link>
            ))}
          </nav>
        </div>
      </header>
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-orange-100 bg-white/95 backdrop-blur md:hidden">
        <ul className="mx-auto flex max-w-md justify-around px-2 py-2">
          {items.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link href={href} className="flex flex-col items-center gap-0.5 rounded-2xl px-3 py-1 text-[11px] font-bold text-muted active:text-brand">
                <Icon className="size-6" />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
