import type { MetadataRoute } from "next";
import { MARCA } from "@/lib/brand";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${MARCA.nome} — ${MARCA.slogan}`,
    short_name: MARCA.nome,
    description: MARCA.descricao,
    start_url: "/login",
    display: "standalone",
    // "any": o aluno gira o celular para ver o vídeo em tela cheia na horizontal ("portrait" travava a rotação no app instalado)
    orientation: "any",
    background_color: MARCA.corFundo,
    theme_color: MARCA.corPrincipal,
    icons: [
      {
        src: "/icons/pwa-192",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/pwa-512",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: MARCA.id === "oxigeno" ? "/oxigeno/icon.svg" : "/icons/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
