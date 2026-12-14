"use client";

import { createElement } from "react";
import { iconeDaMateria } from "@/components/student/PortadaMateria";

interface Props {
  materias: { nome: string; cor: string }[];
  // Vazio = todas entram na prática
  marcadas: string[];
  onMudar: (marcadas: string[]) => void;
}

// Uma bolha por matéria, como atalho: com todas valendo, tocar fica só com aquela; os toques seguintes somam ou tiram.
// Fileira que desliza para o lado quando não cabe.
export function BolhasDeMateria({ materias, marcadas, onMudar }: Props) {
  const todas = materias.map((m) => m.nome);
  const ativas = marcadas.length === 0 ? todas : marcadas;

  function alternar(nome: string) {
    const proximas = marcadas.includes(nome) ? marcadas.filter((m) => m !== nome) : [...marcadas, nome];
    // Sem nenhuma ou com todas, volta para «todas»
    onMudar(proximas.length === 0 || proximas.length === todas.length ? [] : proximas);
  }

  return (
    <div role="group" aria-label="Materias de la práctica" className="scrollbar-none flex min-w-0 gap-3 overflow-x-auto px-1 py-3">
      {materias.map(({ nome, cor }, i) => {
        const ativa = ativas.includes(nome);
        return (
          <button
            key={nome}
            type="button"
            onClick={() => alternar(nome)}
            aria-pressed={marcadas.includes(nome)}
            title={nome}
            className="bolha-vazio group/bolha flex w-20 shrink-0 flex-col items-center gap-1.5"
            style={{ animationDelay: `${i * 0.5}s` }}
          >
            {/* key: troca ao ligar/desligar para o estouro tocar de novo */}
            <span
              key={String(ativa)}
              className="bolha-estoura relative flex h-14 w-14 items-center justify-center rounded-full border-2 transition-colors group-hover/bolha:brightness-110"
              style={{
                borderColor: ativa ? "rgba(255,255,255,0.7)" : "var(--border)",
                background: ativa ? `linear-gradient(to top right, color-mix(in srgb, ${cor} 55%, black), ${cor})` : "var(--bg-elevated)",
                color: ativa ? "white" : "var(--text-muted)",
              }}
            >
              <span className="absolute left-[18%] top-[13%] h-1.5 w-3 -rotate-45 rounded-full" style={{ backgroundColor: "rgba(255,255,255,0.5)" }} />
              {createElement(iconeDaMateria(nome), { className: "h-7 w-7", weight: "duotone", "aria-hidden": true })}
            </span>
            <span className="line-clamp-2 text-center text-[11px] font-semibold leading-tight" style={{ color: ativa ? "var(--text-primary)" : "var(--text-muted)" }}>
              {nome}
            </span>
          </button>
        );
      })}
    </div>
  );
}
