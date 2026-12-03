import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

/**
 * Генерирует OG/Twitter-картинку. Встроенный шрифт ImageResponse не содержит кириллицы,
 * поэтому на картинке только латиница и графика.
 */
export function renderOgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          color: "white",
          background: "linear-gradient(135deg, #6c47ff 0%, #2a1a7a 55%, #0b0b12 100%)",
        }}
      >
        <div style={{ display: "flex", gap: 14 }}>
          {[40, 80, 120, 70, 100, 50].map((h, i) => (
            <div key={i} style={{ width: 18, height: h, borderRadius: 9, background: "rgba(255,255,255,0.85)", alignSelf: "flex-end" }} />
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 132, fontWeight: 800, letterSpacing: -4 }}>ELBRIN</div>
          <div style={{ fontSize: 40, opacity: 0.8 }}>Music catalog · albums · songs · lyrics</div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
