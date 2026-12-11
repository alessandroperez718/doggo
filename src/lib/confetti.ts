const COLORES = ["#ff7a1a", "#ffb347", "#2fbf8f", "#ffe3c2", "#ff5a5f", "#4cc9f0", "#fcd34d"];

export function lanzarConfeti(cantidad = 90) {
  if (typeof document === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const piezas: HTMLElement[] = [];
  for (let i = 0; i < cantidad; i++) {
    const el = document.createElement("span");
    const ancho = 6 + Math.random() * 8;
    el.className = "confeti-pieza";
    el.style.left = `${Math.random() * 100}vw`;
    el.style.width = `${ancho}px`;
    el.style.height = `${ancho * (Math.random() > 0.5 ? 1 : 0.45)}px`;
    el.style.background = COLORES[i % COLORES.length];
    el.style.borderRadius = Math.random() > 0.6 ? "50%" : "2px";
    el.style.setProperty("--dx", `${(Math.random() - 0.5) * 240}px`);
    el.style.setProperty("--rot", `${360 + Math.random() * 720}deg`);
    el.style.setProperty("--dur", `${2 + Math.random() * 1.6}s`);
    el.style.animationDelay = `${Math.random() * 0.4}s`;
    document.body.appendChild(el);
    piezas.push(el);
  }
  setTimeout(() => piezas.forEach((p) => p.remove()), 4500);
}
