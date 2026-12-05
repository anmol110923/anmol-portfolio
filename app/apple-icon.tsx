import { ImageResponse } from "next/og";

// Home-screen icon (iPhone etc.): the Anmol.ai bot face on a dark tile.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(160deg, #1a1840, #08080c)",
        }}
      >
        <div
          style={{
            width: 128,
            height: 128,
            borderRadius: 64,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "radial-gradient(circle at 36% 30%, #ffffff, #ece7ff 40%, #b9b2ea 75%, #8f86d8)",
            boxShadow: "0 0 40px rgba(185,176,255,0.7)",
          }}
        >
          <div
            style={{
              width: 92,
              height: 48,
              borderRadius: 24,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 22,
              background: "linear-gradient(180deg, #1d1b38, #0d0c1f)",
            }}
          >
            <div style={{ width: 12, height: 28, borderRadius: 6, background: "#b9f5ff" }} />
            <div style={{ width: 12, height: 28, borderRadius: 6, background: "#b9f5ff" }} />
          </div>
        </div>
      </div>
    ),
    size,
  );
}
