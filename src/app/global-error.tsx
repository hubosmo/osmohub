"use client";

import { Montserrat } from "next/font/google";
import { Fallo, type PropsDeFalha } from "@/components/layout/erro/Fallo";
import { useLocalStorageValue } from "@/hooks/useStoredValue";
import { MARCA } from "@/lib/brand";
import "./globals.css";

const montserrat = Montserrat({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

// Falha no próprio layout raiz: substitui a página inteira, por isso traz <html>, estilos, fonte e tema
export default function GlobalError(props: PropsDeFalha) {
  const [tema] = useLocalStorageValue("osmo-theme");
  return (
    <html lang="es-419" data-brand={MARCA.id} data-theme={tema === "light" ? "light" : undefined}>
      <body className={montserrat.variable}>
        <title>{`Algo falló | ${MARCA.nome}`}</title>
        <Fallo {...props} sozinha />
      </body>
    </html>
  );
}
