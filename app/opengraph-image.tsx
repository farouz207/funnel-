import { ImageResponse } from "next/og";

export const alt = "Bloom — un parcours personnel pour mieux se comprendre et s’exprimer avec confiance";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "68px 76px",
          backgroundColor: "#F3EFE6",
          color: "#1C1A17",
          border: "18px solid #1C1A17",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", fontSize: 36, fontWeight: 600 }}>
          Bloom<span style={{ color: "#B84A2E" }}>.</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ color: "#B84A2E", fontSize: 20, fontWeight: 600, letterSpacing: 6 }}>
            PARCOURS PERSONNEL
          </div>
          <div style={{ display: "flex", flexDirection: "column", maxWidth: 960, fontFamily: "serif", fontSize: 62, lineHeight: 1.08 }}>
            <div>Mieux te comprendre,</div>
            <div>t’exprimer avec confiance.</div>
          </div>
          <div style={{ color: "#5C554B", fontSize: 27 }}>
            Des repères concrets pour avancer à ton rythme.
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, color: "#5C554B", fontSize: 16, letterSpacing: 4 }}>
          <span style={{ width: 46, height: 2, backgroundColor: "#B84A2E" }} />
          BLOOM · CONNAISSANCE DE SOI
        </div>
      </div>
    ),
    size,
  );
}
