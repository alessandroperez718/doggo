import { headers } from "next/headers";
import { QRCodeSVG } from "qrcode.react";
import Link from "next/link";
import { btn } from "@/components/ui";

export const metadata = { title: "Únete a Doggo" };

export default async function Demo() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = host.startsWith("localhost") ? "http" : "https";
  const url = `${proto}://${host}/registro`;
  return (
    <div className="mx-auto flex min-h-[80vh] max-w-xl flex-col items-center justify-center gap-6 px-5 py-10 text-center">
      <h1 className="text-5xl font-black">Escanea y <span className="text-gradient">únete a Doggo</span></h1>
      <p className="text-lg text-muted">Regístrate en 30 segundos, publica una solicitud o postúlate a pasear.</p>
      <div className="animate-pop-in rounded-[2.5rem] bg-white p-7 shadow-2xl shadow-orange-400/40 ring-8 ring-brand">
        <QRCodeSVG value={url} size={280} fgColor="#2b1b0e" />
      </div>
      <p className="font-mono text-sm font-bold text-muted">{url}</p>
      <Link href="/registro" className={btn}>Registrarme</Link>
    </div>
  );
}
