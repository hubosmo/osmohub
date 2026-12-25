import type { Metadata } from "next";
import { PaginaLegal } from "@/components/marketing/PaginaLegal";
import { TERMINOS } from "@/lib/legal/terminos";

export const metadata: Metadata = { title: TERMINOS.titulo };

export default function TerminosPage() {
  return <PaginaLegal documento={TERMINOS} outra={{ href: "/privacidad", nome: "Política de privacidad" }} />;
}
