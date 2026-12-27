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
  // Mercado Pago configurado: tudo em pesos se paga no site
  mercadoPago: boolean;
}

// O carrinho da página inicial: leva ao cadastro e, dele (ou do login), ao Planes com o plano montado
export function CarritoDeLaPortada({ precos, materias, cotacao, titulo, mercadoPago }: Props) {
  // Sempre leva o plano ao Planes (passando pelo login ou cadastro): lá o aluno paga, ou pede pelo WhatsApp o que
  // ainda não se paga no site (reais). «Pagar» só quando é pelo Mercado Pago
  const compra: Compra = ({ materias: nomes, periodo, moeda }) => {
    const slugs = nomes.flatMap((n) => materias.find((m) => m.nome === n)?.slug ?? []);
    if (slugs.length === 0) return null;
    // Direto ao cadastro: na página inicial só está quem não entrou (com sessão, vai ao painel). Quem já tem conta
    // usa o «Iniciar sesión» de lá, que leva o mesmo destino
    const ir = `/cadastro?redirectTo=${encodeURIComponent(enlaceAlPago(slugs, periodo, moeda))}`;
    return mercadoPago && moeda === "pesos" ? { ir, meio: "Mercado Pago" } : { ir };
  };

  return <MontePlano precos={precos} materias={materias} cotacao={cotacao} titulo={titulo} compra={compra} />;
}
