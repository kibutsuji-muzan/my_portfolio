import { ImageResponse } from "next/og";

export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#120F0D",
          padding: "64px 72px",
          color: "#F7F1E8",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "10px",
              backgroundColor: "#E03A33",
              color: "#FFFBF6",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "24px",
              fontWeight: 700,
            }}
          >
            K
          </div>
          <span style={{ fontSize: "24px", color: "#9AA5B4" }}>kaifi.dev</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <span style={{ fontSize: "20px", color: "#F2635B", letterSpacing: "0.14em" }}>
            KAIFI ANSARI · SOFTWARE ENGINEER
          </span>
          <div style={{ fontSize: "62px", fontWeight: 700, lineHeight: 1.08, maxWidth: "880px" }}>
            Building scalable apps, Flutter packages, and APIs.
          </div>
        </div>

        <div style={{ display: "flex", gap: "16px", fontSize: "20px", color: "#9AA5B4" }}>
          <span>NyayBhakt</span>
          <span>·</span>
          <span>AnsarOud</span>
          <span>·</span>
          <span>Story Editor SDK</span>
          <span>·</span>
          <span>Blender + Three.js 3D</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
