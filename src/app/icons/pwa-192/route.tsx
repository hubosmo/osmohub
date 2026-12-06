import { ImageResponse } from "next/og";
import { IconeDaMarca } from "@/components/brand/IconeDaMarca";

export const runtime = "edge";

export function GET() {
  // Mesma proporção do ícone de 512 px: o desenho menor deixa a abertura do app mais discreta
  return new ImageResponse(<IconeDaMarca tamanho={192} escala={98 / 192} cantos={42} />, { width: 192, height: 192 });
}
