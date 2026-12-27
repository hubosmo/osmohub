"use client";

import { useCallback, useState, type ReactNode } from "react";
import type { Plazo, PrecosDaPortada } from "@/lib/brand";
import { descuento } from "@/lib/planes";
import { tocarSom } from "@/lib/sons";
import { ChaveDeOpcoes } from "./ChaveDeOpcoes";
import { FileiraDeMaterias } from "./FileiraDeMaterias";
import { MaoDeCartas, type CartaNaMao } from "./MaoDeCartas";
import { ResumoDoPlano } from "./ResumoDoPlano";

export type Periodo = Plazo;
export type Moeda = "pesos" | "reales";
export type MateriaDoPlano = { slug?: string; nome: string; detalle: string; disponivel: boolean; capa_url: string | null; capa_url_light: string | null };

// O carrinho do plano: o aluno começa sem nada, põe as matérias tocando nas capas (uma cópia voa até o carrinho),
// escolhe mensal, semestral ou anual e a moeda, e o preço acompanha
// Sem `compra` (ou se ela não tem o que oferecer), «Comprar» leva ao cadastro. Com ela: abre um link fora (o pedido
// pelo WhatsApp), vai a uma página do site (da página inicial ao Planes, para pagar) ou paga agora
export type PedidoDeCompra = { materias: string[]; periodo: Periodo; moeda: Moeda; valor: string };
// `ir` sem `meio`: a página do site onde se compra, mas o pagamento ainda é combinado (botão «Comprar»)
export type AcaoDeCompra = { href: string } | { ir: string; meio?: string } | { pagar: () => Promise<{ url?: string; erro?: string }>; meio: string };
export type Compra = (pedido: PedidoDeCompra) => AcaoDeCompra | null;
// O plano com que o carrinho abre (o que o aluno montou na página inicial antes de entrar)
export type PlanoInicial = { materias: string[]; periodo: Periodo; moeda: Moeda };

interface Props {
  precos: PrecosDaPortada;
  materias: MateriaDoPlano[];
  cotacao: number | null;
  titulo: ReactNode;
  compra?: Compra;
  inicial?: PlanoInicial | null;
}

export function MontePlano({ precos, materias, cotacao, titulo, compra, inicial }: Props) {
  const [periodo, setPeriodo] = useState<Periodo>(inicial?.periodo ?? "mensual");
  const [moeda, setMoeda] = useState<Moeda>(inicial?.moeda === "reales" && cotacao ? "reales" : "pesos");
  const [cartas, setCartas] = useState<CartaNaMao[]>(() =>
    materias.filter((m) => m.disponivel && inicial?.materias.includes(m.nome)).slice(0, precos.todas ? materias.length : 2)
      .map((materia) => ({ materia, origem: null, saindo: false })),
  );
  // Sem preço para «todas», não dá para somar uma terceira: ela entra no lugar da mais antiga
  const maximo = precos.todas ? materias.length : 2;
  const escolhidas = cartas.filter((c) => !c.saindo).map((c) => c.materia.nome);

  function alternar(materia: MateriaDoPlano, origem: HTMLElement) {
    // Entrou uma matéria e com ela se fecha um par: som de prêmio
    const depois = escolhidas.length + 1;
    if (!escolhidas.includes(materia.nome) && depois <= maximo && depois % 2 === 0) tocarSom("premio");
    setCartas((atuais) => {
      const esta = atuais.find((c) => c.materia.nome === materia.nome);
      if (esta) return atuais.map((c) => (c === esta ? { ...c, saindo: !c.saindo } : c));
      const ficam = atuais.filter((c) => !c.saindo);
      const sobra = ficam.length + 1 - maximo;
      const saem = new Set(ficam.slice(0, Math.max(sobra, 0)).map((c) => c.materia.nome));
      return [...atuais.map((c) => (saem.has(c.materia.nome) ? { ...c, saindo: true } : c)), { materia, origem, saindo: false }];
    });
  }

  const tirar = useCallback((nome: string) => setCartas((atuais) => atuais.filter((c) => c.materia.nome !== nome)), []);

  const selo = (plazo: Plazo) => `−${descuento(precos.una.mensual, precos.una[plazo], plazo)}%`;

  return (
    <div className="flex flex-col items-center gap-3">
      {titulo}

      <div className="entra flex w-full flex-col items-center gap-4 sm:w-auto sm:flex-row sm:gap-3 [&>*]:min-w-0">
        <ChaveDeOpcoes rotulo="Forma de pago" valor={periodo} onMudar={setPeriodo} opcoes={[{ id: "mensual", nome: "Mensual" }, { id: "semestral", nome: "Semestral", selo: selo("semestral") }, { id: "anual", nome: "Anual", selo: selo("anual") }]} />
        {cotacao && <ChaveDeOpcoes rotulo="Moneda" valor={moeda} onMudar={setMoeda} opcoes={[{ id: "pesos", nome: "Pesos", bandeira: "/bandeiras/ar.svg" }, { id: "reales", nome: "Reales (Pix)", bandeira: "/bandeiras/br.svg" }]} />}
      </div>

      <p className="entra text-center text-sm font-semibold" style={{ color: "var(--text-secondary)" }}>
        {escolhidas.length === 0 ? "Agregá las disciplinas que querés" : "Tocá de nuevo una disciplina para quitarla"}
      </p>

      {/* No computador: matérias à esquerda (deslizam se forem muitas) e o carrinho parado à direita, da mesma altura */}
      <div className="grid w-full grid-cols-1 items-center gap-3 md:grid-cols-[1fr_17rem] md:gap-6">
        <div className="min-w-0">
          <FileiraDeMaterias materias={materias} escolhidas={escolhidas} onAlternar={alternar} />
        </div>

        <ResumoDoPlano compra={compra} precos={precos} escolhidas={escolhidas} periodo={periodo} moeda={moeda} cotacao={cotacao} mao={<MaoDeCartas cartas={cartas} onSaiu={tirar} />} />
      </div>

      <p className="max-w-xl text-center text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
        {precos.incluye} {moeda === "reales" ? "Valor aproximado, según la cotización del día." : compra ? "Activamos tu acceso cuando se confirme el pago." : "Argentina: Mercado Pago · Brasil: Pix."}
      </p>
    </div>
  );
}
