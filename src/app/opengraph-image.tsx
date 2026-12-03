import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Aishwarya Anand — AI/ML Evaluation Engineer & Data Scientist";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Read once at module scope — the asset doesn't depend on request data.
const portraitData = await readFile(join(process.cwd(), "src/assets/images/portrait.jpg"), "base64");
const portraitSrc = `data:image/jpeg;base64,${portraitData}`;

const SPECTRUM = ["#61bb46", "#fdb827", "#f5821f", "#e03a3e", "#963d97", "#009ddc"];

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "linear-gradient(135deg, #000000 0%, #0b1220 100%)",
          color: "#f5f5f7",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: 760,
            padding: "72px 0 72px 80px",
          }}
        >
          <div style={{ display: "flex", fontSize: 24, letterSpacing: 4, color: "#2997ff", textTransform: "uppercase", fontWeight: 600 }}>
            AI &amp; LLM Evaluation · Singapore
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 96, fontWeight: 700, letterSpacing: -4, lineHeight: 1 }}>Aishwarya Anand</div>
            <div style={{ marginTop: 26, fontSize: 36, color: "#a1a1a6", letterSpacing: -1 }}>
              Language models, computer vision and the evidence behind them.
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", width: 180, height: 4, marginBottom: 22 }}>
              {SPECTRUM.map((c) => (
                <div key={c} style={{ flex: 1, background: c }} />
              ))}
            </div>
            <div style={{ display: "flex", fontSize: 22, color: "#86868b", whiteSpace: "nowrap" }}>
              AI/ML Evaluation Engineer · Data Scientist · AI/LLM Researcher
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", flex: 1, paddingRight: 72 }}>
          <img
            src={portraitSrc}
            alt=""
            width={340}
            height={448}
            style={{ width: 340, height: 448, objectFit: "cover", borderRadius: 36, border: "2px solid rgba(255,255,255,0.12)" }}
          />
        </div>
      </div>
    ),
    { ...size },
  );
}
