"use client";

import type { ReactNode } from "react";
import type { PrecosDaPortada } from "@/lib/brand";
import { enlaceAlPago } from "@/lib/planes";
import { MontePlano, type Compra, type MateriaDoPlano } from "./MontePlano";

interface Props {
  precos: PrecosDaPortada;
  materias: MateriaDoPlano[];
  cotacao: number | null;
  titulo: ReactNode;
  // Mercado Pago configurado: semestral e anual em pesos se pagam no site
  mercadoPago: boolean;
}

// O carrinho da página inicial. O que já se paga no site (pesos, semestral ou anual) leva ao Planes com o plano
// montado: quem não entrou passa antes pelo login ou cadastro. O resto continua levando ao cadastro
export function CarritoDeLaPortada({ precos, materias, cotacao, titulo, mercadoPago }: Props) {
  const compra: Compra = ({ materias: nomes, periodo, moeda }) => {
    if (!mercadoPago || moeda !== "pesos" || periodo === "mensual") return null;
    const slugs = nomes.flatMap((n) => materias.find((m) => m.nome === n)?.slug ?? []);
    return slugs.length > 0 ? { ir: enlaceAlPago(slugs, periodo, moeda), meio: "Mercado Pago" } : null;
  };

  return <MontePlano precos={precos} materias={materias} cotacao={cotacao} titulo={titulo} compra={compra} />;
}
