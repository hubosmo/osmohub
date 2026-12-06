import { ImageResponse } from "next/og";
import { IconeDaMarca } from "@/components/brand/IconeDaMarca";

export const runtime = "edge";

export function GET() {
  // O Android usa este ícone na abertura do app: o desenho ocupa ~51% do quadrado, com margem em volta
  return new ImageResponse(<IconeDaMarca tamanho={512} escala={262 / 512} cantos={112} />, { width: 512, height: 512 });
}
