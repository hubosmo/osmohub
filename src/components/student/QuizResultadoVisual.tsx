"use client";

import { Dica } from "@/components/ui/Dica";
import { useEffect, useState } from "react";

// Peças visuais da tela de resultado do questionário: medidor em forma de bolha de O₂ e bolhas de comemoração.

const DURACAO_MS = 1100;

// Onda na superfície do líquido; fica logo acima dele
function Onda({ cor, className }: { cor: string; className: string }) {
  return (
    <svg className={`onda-resultado absolute bottom-full left-0 w-[200%] ${className}`} viewBox="0 0 200 10" preserveAspectRatio="none" style={{ color: cor }}>
      <path d="M0 5 Q25 0 50 5 T100 5 T150 5 T200 5 V10 H0Z" fill="currentColor" />
    </svg>
  );
}

// Conta de 0 até o valor; com movimento reduzido, mostra o valor direto
function useContagem(valor: number) {
  const [atual, setAtual] = useState(0);
  useEffect(() => {
    const duracao = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : DURACAO_MS;
    const inicio = performance.now();
    let raf = requestAnimationFrame(function passo(agora) {
      const t = duracao === 0 ? 1 : Math.min(1, Math.max(0, (agora - inicio) / duracao));
      setAtual(Math.round(valor * (1 - (1 - t) ** 3)));
      if (t < 1) raf = requestAnimationFrame(passo);
    });
    return () => cancelAnimationFrame(raf);
  }, [valor]);
  return atual;
}

export function MedidorOxigeno({ pct, cor, detalhe, compacto }: { pct: number; cor: string; detalhe: string; compacto: boolean }) {
  const atual = useContagem(pct);
  const liquido = `color-mix(in srgb, ${cor} 32%, transparent)`;

  return (
    <div
      role="img"
      aria-label={`${pct} %, ${detalhe}`}
      className={`relative mx-auto overflow-hidden rounded-full ${compacto ? "h-28 w-28" : "h-36 w-36"}`}
      style={{ border: `3px solid ${cor}`, backgroundColor: "var(--bg-elevated)" }}
    >
      {/* Líquido que sobe junto com o número */}
      <div className="absolute inset-x-0 bottom-0" style={{ height: `${atual}%`, backgroundColor: liquido }}>
        {atual > 0 && atual < 100 && <Onda cor={liquido} className="h-2" />}
      </div>
      {/* Brilho da bolha */}
      <span className="absolute left-[18%] top-[14%] h-3 w-5 -rotate-45 rounded-full" style={{ backgroundColor: "color-mix(in srgb, var(--text-primary) 18%, transparent)" }} />
      <div className="relative flex h-full flex-col items-center justify-center">
        <p className={`font-black tabular-nums leading-none ${compacto ? "text-3xl" : "text-4xl"}`} style={{ color: "var(--text-primary)" }}>{atual}%</p>
        <p className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>{detalhe}</p>
      </div>
    </div>
  );
}

// Posições calculadas a partir do índice (sem sorteio, para o desenho ser o mesmo a cada render)
const BOLHAS = Array.from({ length: 34 }, (_, i) => ({
  esquerda: (i * 37 + 5) % 100,
  lado: 8 + ((i * 13) % 26),
  atraso: (i % 9) * 0.14,
  duracao: 2.4 + ((i * 7) % 11) / 8,
  cor: i % 3 === 0 ? "var(--logo-texto)" : "var(--accent)",
}));

export function BolhasSubindo() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden" style={{ zIndex: 40 }}>
      {BOLHAS.map((b, i) => (
        <span
          key={i}
          className="bolha-resultado absolute rounded-full border"
          style={{
            left: `${b.esquerda}%`, width: b.lado, height: b.lado,
            animationDelay: `${b.atraso}s`, animationDuration: `${b.duracao}s`,
            borderColor: b.cor, backgroundColor: `color-mix(in srgb, ${b.cor} 22%, transparent)`,
          }}
        />
      ))}
    </div>
  );
}

// Altura máxima do líquido na bolha pequena: sobra espaço para a onda aparecer também com 100 %
const NIVEL_MAXIMO = 82;

// Versão pequena do medidor, para os cards: a melhor nota do aluno naquele questionário
export function BolhaNota({ pct, aprovado }: { pct: number | null; aprovado: boolean }) {
  const cor = pct === null ? "var(--border)" : aprovado ? "var(--success)" : "var(--error)";
  const liquido = `color-mix(in srgb, ${cor} 32%, transparent)`;

  const rotulo = pct === null ? "Pendiente" : `Mejor: ${pct} %`;

  return (
    <Dica texto={rotulo} className="inline-flex shrink-0">
    <span
      role="img"
      aria-label={pct === null ? "Pendiente" : `Mejor: ${pct} %`}
      className={`relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 ${pct === null ? "border-dashed" : ""}`}
      style={{ borderColor: cor }}
    >
      {pct !== null && (
        // A camada de fora sobe quando o card aparece; a de dentro, de novo ao passar o mouse
        <span className="bolha-nota-entrada absolute inset-0">
          <span className="bolha-nota-liquido absolute inset-x-0 bottom-0" style={{ height: `${Math.min(pct, NIVEL_MAXIMO)}%`, backgroundColor: liquido }}>
            {pct > 0 && <Onda cor={liquido} className="h-2" />}
          </span>
        </span>
      )}
      <span className="relative text-[11px] font-bold tabular-nums" style={{ color: pct === null ? "var(--text-muted)" : "var(--text-primary)" }}>
        {pct === null ? "–" : `${pct}%`}
      </span>
    </span>
    </Dica>
  );
}
