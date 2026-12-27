"use client";

import { useState } from "react";
import { MontePlano, type Compra, type MateriaDoPlano, type PlanoInicial } from "@/components/marketing/MontePlano";
import { TituloCapa } from "@/components/student/TituloCapa";
import type { PrecosDaPortada } from "@/lib/brand";
import { pagarConMercadoPago } from "@/lib/actions/pagos";
import { enlaceDelPedido } from "@/lib/planes";
import { ConfirmarSuscripcion, type PedidoMensual } from "./ConfirmarSuscripcion";

interface Props {
  precos: PrecosDaPortada;
  materias: MateriaDoPlano[];
  cotacao: number | null;
  correo: string;
  // Nome escrito como nas capas da marca
  comoCapa: boolean;
  // Mercado Pago configurado: tudo em pesos se paga no site
  mercadoPago: boolean;
  // O plano montado na página inicial, quando o aluno veio de lá
  inicial: PlanoInicial | null;
}

// O mesmo carrinho da página inicial. Em pesos, pelo Mercado Pago: semestral e anual num pagamento só, mensal por
// débito automático (antes, o aluno confirma o e-mail do Mercado Pago). Reais, enquanto o Pix não está integrado,
// abre o WhatsApp com o pedido escrito
export function CarritoDelAlumno({ precos, materias, cotacao, correo, comoCapa, mercadoPago, inicial }: Props) {
  const [mensual, setMensual] = useState<PedidoMensual | null>(null);
  // A janela só é montada depois do primeiro uso (no servidor não há `document`)
  const [usado, setUsado] = useState(false);

  const compra: Compra = ({ materias: nomes, periodo, moeda, valor }) => {
    if (mercadoPago && moeda === "pesos") {
      const slugs = nomes.flatMap((n) => materias.find((m) => m.nome === n)?.slug ?? []);
      if (periodo === "mensual") {
        return {
          pagar: async () => { setUsado(true); setMensual({ slugs, materias: materias.filter((m) => nomes.includes(m.nome)), valor }); return {}; },
          meio: "Mercado Pago",
        };
      }
      return { pagar: () => pagarConMercadoPago(slugs, periodo), meio: "Mercado Pago" };
    }
    const href = enlaceDelPedido(`Hola, quiero inscribirme en ${nomes.join(" y ")}, plan ${periodo} (${valor}). Mi correo es ${correo}.`);
    return href ? { href } : null;
  };

  return (
    <>
      <MontePlano
        precos={precos}
        materias={materias}
        cotacao={cotacao}
        compra={compra}
        inicial={inicial}
        titulo={comoCapa
          ? <TituloCapa como="h2" nome={precos.titulo} className="text-4xl" />
          : <h2 className="text-3xl font-bold" style={{ color: "var(--text-primary)" }}>{precos.titulo}</h2>}
      />
      {usado && <ConfirmarSuscripcion pedido={mensual} correo={correo} onFechar={() => setMensual(null)} />}
    </>
  );
}
