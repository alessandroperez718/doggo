import { ImageResponse } from "next/og";

export const alt = "Doggo: tu doggo nunca camina solo";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const FOTO = "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800&q=80";

async function fotoComoDataUri() {
  try {
    const res = await fetch(FOTO);
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    return `data:image/jpeg;base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

function Huella({ s, color = "white" }: { s: number; color?: string }) {
  return (
    <div style={{ display: "flex", position: "relative", width: s, height: s }}>
      <div style={{ position: "absolute", left: s * 0.22, top: s * 0.5, width: s * 0.56, height: s * 0.42, borderRadius: 9999, background: color, display: "flex" }} />
      {[[0.02, 0.36], [0.2, 0.08], [0.55, 0.08], [0.73, 0.36]].map(([x, y], i) => (
        <div key={i} style={{ position: "absolute", left: s * x, top: s * y, width: s * 0.25, height: s * 0.3, borderRadius: 9999, background: color, display: "flex" }} />
      ))}
    </div>
  );
}

export default async function Image() {
  const foto = await fotoComoDataUri();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "linear-gradient(120deg, #ff6a00, #ff8f2a 50%, #ffb347)", color: "white" }}>
        <div style={{ position: "absolute", right: -120, top: -140, width: 480, height: 480, borderRadius: 9999, background: "rgba(255,255,255,0.14)", display: "flex" }} />
        <div style={{ position: "absolute", left: 360, bottom: -190, width: 420, height: 420, borderRadius: 9999, background: "rgba(255,230,160,0.2)", display: "flex" }} />

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 26, padding: "0 0 0 80px", width: 690 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ display: "flex", width: 60, height: 60, borderRadius: 9999, background: "rgba(255,255,255,0.28)", alignItems: "center", justifyContent: "center" }}><Huella s={34} /></div>
            <div style={{ display: "flex", fontSize: 38, fontWeight: 900 }}>Doggo</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 84, fontWeight: 900, lineHeight: 1.0 }}>
            <div style={{ display: "flex" }}>Tu doggo nunca</div>
            <div style={{ display: "flex" }}>camina</div>
            <div style={{ display: "flex", flexDirection: "column", alignSelf: "flex-start", color: "#fff1c9" }}>
              <div style={{ display: "flex" }}>solo</div>
              <div style={{ display: "flex", height: 9, borderRadius: 9999, background: "white", marginTop: 2 }} />
            </div>
          </div>
          <div style={{ display: "flex", fontSize: 28, fontWeight: 700, opacity: 0.95, maxWidth: 520 }}>Vecinos de la CDMX que pasean y cuidan a tu perro.</div>
        </div>

        <div style={{ position: "absolute", right: 70, top: 55, width: 420, height: 520, display: "flex", borderRadius: "56px 150px 56px 56px", overflow: "hidden", border: "10px solid rgba(255,255,255,0.35)", background: "#ffe3c2", alignItems: "center", justifyContent: "center" }}>
          {foto ? (
            <img src={foto} width={420} height={520} style={{ width: 420, height: 520, objectFit: "cover" }} alt="" />
          ) : (
            <Huella s={200} color="#ff7a1a" />
          )}
        </div>

        <div style={{ position: "absolute", right: 430, bottom: 46, display: "flex", alignItems: "center", gap: 14, background: "white", color: "#2b1b0e", borderRadius: 28, padding: "16px 26px", boxShadow: "0 18px 40px rgba(0,0,0,0.25)" }}>
          <div style={{ display: "flex", width: 52, height: 52, borderRadius: 16, background: "linear-gradient(120deg,#ff6a00,#ffa63d)", alignItems: "center", justifyContent: "center", fontSize: 30, fontWeight: 900, color: "white" }}>$</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 18, fontWeight: 700, color: "#7a6652" }}>Pago en efectivo</div>
            <div style={{ display: "flex", fontSize: 32, fontWeight: 900 }}>$150 MXN</div>
          </div>
        </div>

        <div style={{ position: "absolute", right: 40, top: 110, display: "flex", background: "#2fbf8f", color: "white", fontSize: 26, fontWeight: 900, borderRadius: 22, padding: "12px 24px", boxShadow: "0 14px 30px rgba(0,0,0,0.22)" }}>Solo tu colonia</div>
      </div>
    ),
    size,
  );
}
