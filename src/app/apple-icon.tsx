import { ImageResponse } from "next/og";
import { RuneMark } from "@/lib/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#1e1b4b" }}>
        <RuneMark size={180} />
      </div>
    ),
    size,
  );
}
