import type { Metadata } from "next";
import { AvisoDeErro } from "@/components/layout/erro/AvisoDeErro";

export const metadata: Metadata = { title: "Página no encontrada" };

// Endereço que não existe em nenhuma rota
export default function NotFound() {
  return <AvisoDeErro tipo="no-encontrada" sozinha />;
}
