"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { ShoppingCart } from "lucide-react";
import { ArteDaMateria } from "./ArteDaMateria";
import { ate } from "./useVooDaCapa";
import type { MateriaDoPlano } from "./MontePlano";

const SUAVE = "cubic-bezier(0.23, 1, 0.32, 1)";
// Medidas da mão, em px: largura do espaço, da carta, e quanto cada uma aparece por baixo da seguinte
const ESPACO = 88;
const CARTA = 42;
const PASSO = 15;
const MAXIMO = 4;

// `origem` null: a carta já estava no carrinho ao abrir a página (plano escolhido na página inicial), sem voo
export type CartaNaMao = { materia: MateriaDoPlano; origem: HTMLElement | null; saindo: boolean };

interface PropsDaCarta {
  carta: CartaNaMao;
  esquerda: number;
  giro: number;
  onSaiu: (nome: string) => void;
}

// Uma miniatura: chega voando desde o cartão da fileira (encolhendo) e, ao sair, volta para ele
function MiniCarta({ carta, esquerda, giro, onSaiu }: PropsDaCarta) {
  const caixa = useRef<HTMLSpanElement>(null);
  const reduzir = useReducedMotion();
  const { origem, saindo, materia } = carta;

  useLayoutEffect(() => {
    const el = caixa.current;
    if (!el || !origem || reduzir) return;
    const voo = el.animate([{ transform: ate(el, origem.getBoundingClientRect()) }, { transform: "none" }], { duration: 480, easing: SUAVE });
    return () => voo.cancel();
  }, [origem, reduzir]);

  useEffect(() => {
    const el = caixa.current;
    if (!el || !saindo) return;
    if (reduzir) { onSaiu(materia.nome); return; }
    const destino = origem ? ate(el, origem.getBoundingClientRect()) : "translateY(-12px) scale(0.8)";
    const volta = el.animate([{ transform: "none", opacity: 1 }, { transform: destino, opacity: origem ? 0.2 : 0 }], { duration: 320, easing: SUAVE, fill: "forwards" });
    volta.onfinish = () => onSaiu(materia.nome);
    // Cancelada (o aluno voltou a pôr a matéria no meio do caminho), a carta fica onde estava
    return () => volta.cancel();
  }, [saindo, origem, reduzir, materia.nome, onSaiu]);

  return (
    <span ref={caixa} className="absolute bottom-1 block transition-[left] duration-300" style={{ left: esquerda, width: CARTA }}>
      {/* O giro fica dentro: no de fora, entortaria o caminho do voo */}
      <span className="block aspect-[9/16] origin-bottom overflow-hidden rounded-lg border border-white/60 shadow-lg transition-[rotate] duration-300" style={{ rotate: `${giro}deg`, backgroundColor: "var(--bg-surface)" }}>
        <ArteDaMateria materia={materia} />
      </span>
    </span>
  );
}

// As matérias do carrinho como uma mão de baralho fechada: juntas, um pouco abertas, para dar para contar
export function MaoDeCartas({ cartas, onSaiu }: { cartas: CartaNaMao[]; onSaiu: (nome: string) => void }) {
  const visiveis = cartas.slice(-MAXIMO);
  const escondidas = cartas.length - visiveis.length;
  const inicio = (ESPACO - CARTA - PASSO * Math.max(visiveis.length - 1, 0)) / 2;

  return (
    <div aria-hidden="true" className="relative h-20 shrink-0" style={{ width: ESPACO }}>
      {cartas.length === 0 && (
        <span className="absolute bottom-1 flex aspect-[9/16] items-center justify-center rounded-lg border-2 border-dashed" style={{ left: inicio, width: CARTA, borderColor: "var(--border)", color: "var(--text-muted)" }}>
          <ShoppingCart size={20} />
        </span>
      )}
      {visiveis.map((carta, i) => (
        <MiniCarta key={carta.materia.nome} carta={carta} esquerda={inicio + i * PASSO} giro={(i - (visiveis.length - 1) / 2) * 7} onSaiu={onSaiu} />
      ))}
      {escondidas > 0 && <span className="absolute right-0 top-0 rounded-full px-1.5 text-[11px] font-bold text-white" style={{ backgroundColor: "var(--accent)" }}>+{escondidas}</span>}
    </div>
  );
}
