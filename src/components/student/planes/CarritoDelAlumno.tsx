"use client";

import { MontePlano, type MateriaDoPlano } from "@/components/marketing/MontePlano";
import { TituloCapa } from "@/components/student/TituloCapa";
import type { PrecosDaPortada } from "@/lib/brand";
import { enlaceDelPedido } from "@/lib/planes";

interface Props {
  precos: PrecosDaPortada;
  materias: MateriaDoPlano[];
  cotacao: number | null;
  correo: string;
  // Nome escrito como nas capas da marca
  comoCapa: boolean;
}

// O mesmo carrinho da página inicial; aqui «Comprar» abre o WhatsApp com o pedido escrito
export function CarritoDelAlumno({ precos, materias, cotacao, correo, comoCapa }: Props) {
  return (
    <MontePlano
      precos={precos}
      materias={materias}
      cotacao={cotacao}
      enlaceDeCompra={(escolhidas, periodo, valor) =>
        enlaceDelPedido(`Hola, quiero inscribirme en ${escolhidas.join(" y ")}, plan ${periodo} (${valor}). Mi correo es ${correo}.`)}
      titulo={comoCapa
        ? <TituloCapa como="h2" nome={precos.titulo} className="text-4xl" />
        : <h2 className="text-3xl font-bold" style={{ color: "var(--text-primary)" }}>{precos.titulo}</h2>}
    />
  );
}
