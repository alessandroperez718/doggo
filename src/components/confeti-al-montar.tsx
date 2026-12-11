"use client";
import { useEffect } from "react";
import { lanzarConfeti } from "@/lib/confetti";

export function ConfetiAlMontar({ clave }: { clave: string }) {
  useEffect(() => {
    const k = `confeti-${clave}`;
    if (sessionStorage.getItem(k)) return;
    sessionStorage.setItem(k, "1");
    lanzarConfeti();
  }, [clave]);
  return null;
}
