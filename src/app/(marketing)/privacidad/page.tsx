import type { Metadata } from "next";
import { PaginaLegal } from "@/components/marketing/PaginaLegal";
import { PRIVACIDAD } from "@/lib/legal/privacidad";

export const metadata: Metadata = { title: PRIVACIDAD.titulo };

export default function PrivacidadPage() {
  return <PaginaLegal documento={PRIVACIDAD} outra={{ href: "/terminos", nome: "Términos y condiciones" }} />;
}
