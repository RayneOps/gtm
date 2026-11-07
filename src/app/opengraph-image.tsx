import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "RayneOps GTM: go-to-market systems and implementation";

const STAGES = ["Target", "Research", "Qualify", "Engage", "Follow up", "Measure"];

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#0B1020",
          color: "#F6F8FC",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="60" height="60" viewBox="0 0 64 64">
            <rect x="16" y="12" width="12" height="40" rx="3" fill="#F6F8FC" />
            <path
              fillRule="evenodd"
              fill="#F6F8FC"
              d="M16 12 H40 C46.6 12 52 17.4 52 24 C52 30.6 46.6 36 40 36 H24 V12 Z M28 19 H40 C42.76 19 45 21.24 45 24 C45 26.76 42.76 29 40 29 H28 Z"
            />
            <path d="M24 36 L34 36 L50 52 L38 52 Z" fill="#F6F8FC" />
            <circle cx="40" cy="24" r="4.5" fill="#23C8B5" />
          </svg>
          <span style={{ fontSize: 36, fontWeight: 600 }}>RayneOps</span>
          <span
            style={{
              fontSize: 22,
              fontWeight: 600,
              color: "#6C9BFF",
              border: "2px solid rgba(108,155,255,0.4)",
              borderRadius: 8,
              padding: "2px 10px",
            }}
          >
            GTM
          </span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 68, fontWeight: 600, lineHeight: 1.08, maxWidth: 960 }}>Build the system behind your pipeline.</div>
          <div style={{ marginTop: 24, fontSize: 28, color: "#8794AB", maxWidth: 980 }}>
            Go-to-market systems and implementation for B2B service and professional services firms.
          </div>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          {STAGES.map((stage, index) => (
            <div
              key={stage}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 16px",
                borderRadius: 10,
                border: "1px solid rgba(246,248,252,0.17)",
                fontSize: 20,
                color: "#C9D2E3",
              }}
            >
              <span style={{ color: "#6C9BFF", fontWeight: 600 }}>{`0${index + 1}`}</span>
              {stage}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
