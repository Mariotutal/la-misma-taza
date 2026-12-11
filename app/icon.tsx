import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    <div style={{ position: "relative", display: "flex", width: 64, height: 64, borderRadius: 15, background: "#39261f" }}>
      <div style={{ position: "absolute", display: "flex", left: 41, top: 24, width: 13, height: 13, borderRadius: 9, border: "4px solid #f5ddba" }} />
      <div style={{ position: "absolute", display: "flex", left: 12, top: 19, width: 31, height: 27, borderRadius: "6px 6px 14px 14px", background: "#f5ddba" }} />
      <div style={{ position: "absolute", display: "flex", left: 15, top: 20, width: 25, height: 8, borderRadius: "50%", background: "#a5432e" }} />
      <div style={{ position: "absolute", display: "flex", left: 10, top: 47, width: 37, height: 3, borderRadius: 5, background: "#c78c60" }} />
    </div>,
    size,
  );
}
