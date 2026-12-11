import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";
import { NavBar } from "@/components/nav-bar";

const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito", weight: ["400", "600", "700", "800", "900"] });

export const metadata: Metadata = {
  title: "Doggo · Tu doggo nunca camina solo",
  description: "Vecinos de la CDMX que pasean y cuidan a tu perro. Pago en efectivo, sin vueltas.",
  icons: { icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🐶</text></svg>" },
};
export const viewport: Viewport = { themeColor: "#ff7a1a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX" className={nunito.variable}>
      <body className="min-h-screen pb-24 md:pb-0">
        <NavBar />
        <main>{children}</main>
      </body>
    </html>
  );
}
