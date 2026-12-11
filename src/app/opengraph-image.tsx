import { ImageResponse } from "next/og";

export const alt = "Doggo: tu doggo nunca camina solo";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  const huella = (s: number) => (
    <div style={{ display: "flex", position: "relative", width: s, height: s }}>
      <div style={{ position: "absolute", left: s * 0.22, top: s * 0.5, width: s * 0.56, height: s * 0.42, borderRadius: 9999, background: "white", display: "flex" }} />
      {[[0.02, 0.36], [0.2, 0.08], [0.55, 0.08], [0.73, 0.36]].map(([x, y], i) => (
        <div key={i} style={{ position: "absolute", left: s * x, top: s * y, width: s * 0.25, height: s * 0.3, borderRadius: 9999, background: "white", display: "flex" }} />
      ))}
    </div>
  );
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "70px 90px", background: "linear-gradient(120deg, #ff6a00, #ff8f2a 50%, #ffb347)", color: "white" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 24, maxWidth: 700 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 44, fontWeight: 900 }}>
            <div style={{ display: "flex", width: 76, height: 76, borderRadius: 9999, background: "rgba(255,255,255,0.25)", alignItems: "center", justifyContent: "center" }}>{huella(44)}</div>
            Doggo
          </div>
          <div style={{ display: "flex", fontSize: 88, fontWeight: 900, lineHeight: 1.02 }}>Tu doggo nunca camina solo</div>
          <div style={{ display: "flex", fontSize: 32, opacity: 0.92 }}>Vecinos de la CDMX que pasean y cuidan a tu perro. Pago en efectivo.</div>
        </div>
        <div style={{ display: "flex", width: 330, height: 330, borderRadius: 9999, background: "rgba(255,255,255,0.22)", alignItems: "center", justifyContent: "center", border: "10px solid rgba(255,255,255,0.45)" }}>{huella(190)}</div>
      </div>
    ),
    size,
  );
}
