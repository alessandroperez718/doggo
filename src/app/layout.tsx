import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";
import { NavBar } from "@/components/nav-bar";

const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito", weight: ["400", "600", "700", "800", "900"] });

const sitio = process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(sitio),
  title: "Doggo · Tu doggo nunca camina solo",
  description: "Vecinos de la CDMX que pasean y cuidan a tu perro. Pago en efectivo, sin vueltas.",
  openGraph: { title: "Doggo · Tu doggo nunca camina solo", description: "Vecinos de la CDMX que pasean y cuidan a tu perro. Pago en efectivo.", siteName: "Doggo", locale: "es_MX", type: "website" },
  twitter: { card: "summary_large_image", title: "Doggo · Tu doggo nunca camina solo", description: "Vecinos de la CDMX que pasean y cuidan a tu perro. Pago en efectivo." },
  icons: { icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='50' fill='%23ff7a1a'/><ellipse cx='50' cy='66' rx='19' ry='15' fill='white'/><circle cx='27' cy='46' r='8' fill='white'/><circle cx='42' cy='30' r='8' fill='white'/><circle cx='58' cy='30' r='8' fill='white'/><circle cx='73' cy='46' r='8' fill='white'/></svg>" },
};
export const viewport: Viewport = { themeColor: "#ff7a1a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX" className={nunito.variable}>
      <body className="min-h-screen pb-28 md:pb-0">
        <NavBar />
        <main>{children}</main>
      </body>
    </html>
  );
}
