import { ImageResponse } from "next/og";
import { IconeDaMarca } from "@/components/brand/IconeDaMarca";

export const runtime = "edge";
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(<IconeDaMarca tamanho={180} escala={128 / 180} />, { ...size });
}
