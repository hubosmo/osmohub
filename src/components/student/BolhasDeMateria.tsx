"use client";

import { EsferaDaMateria } from "@/components/student/EsferaDaMateria";
import { useArrastarParaRolar } from "@/hooks/useArrastarParaRolar";

interface Props {
  materias: { nome: string; cor: string }[];
  // Vazio = todas entram na prática
  marcadas: string[];
  onMudar: (marcadas: string[]) => void;
  // Nome do grupo para leitores de tela
  rotulo?: string;
}

// Uma bolha por matéria, como atalho: com todas valendo, tocar fica só com aquela; os toques seguintes somam ou tiram.
// Fileira que desliza para o lado quando não cabe: no toque, com o dedo; no computador, arrastando com o mouse.
export function BolhasDeMateria({ materias, marcadas, onMudar, rotulo = "Materias de la práctica" }: Props) {
  const fileira = useArrastarParaRolar<HTMLDivElement>();
  const todas = materias.map((m) => m.nome);
  const ativas = marcadas.length === 0 ? todas : marcadas;

  function alternar(nome: string) {
    const proximas = marcadas.includes(nome) ? marcadas.filter((m) => m !== nome) : [...marcadas, nome];
    // Sem nenhuma ou com todas, volta para «todas»
    onMudar(proximas.length === 0 || proximas.length === todas.length ? [] : proximas);
  }

  return (
    <div ref={fileira} role="group" aria-label={rotulo} className="fileira-esfumada scrollbar-none flex min-w-0 gap-3 overflow-x-auto px-1 py-3">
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
            <EsferaDaMateria key={String(ativa)} nome={nome} cor={cor} ativa={ativa} />
            <span className="line-clamp-2 text-center text-[11px] font-semibold leading-tight" style={{ color: ativa ? "var(--text-primary)" : "var(--text-muted)" }}>
              {nome}
            </span>
          </button>
        );
      })}
    </div>
  );
}
