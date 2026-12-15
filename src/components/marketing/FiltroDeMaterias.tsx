"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { nomeDoNivel } from "@/lib/brand";
import { CartaoDaUnidade } from "./CartaoDaUnidade";
import { DetalheDaUnidade, type Escolhida } from "./DetalheDaUnidade";
import type { MateriaDaPortada } from "./montar-materias";

// Uma matéria por vez: os botões trocam as capas mostradas. Tocar numa capa abre o popup dela
export function FiltroDeMaterias({ materias, titulo }: { materias: MateriaDaPortada[]; titulo: ReactNode }) {
  const [indice, setIndice] = useState(0);
  // A unidade fica guardada ao fechar, para o popup não esvaziar durante a saída
  const [escolhida, setEscolhida] = useState<Escolhida | null>(null);
  const [aberto, setAberto] = useState(false);
  const [naTela, setNaTela] = useState(false);
  const grade = useRef<HTMLDivElement>(null);
  const materia = materias[indice];
  const cor = materia.cor ?? "var(--accent)";
  const total = materia.unidades.length;
  // Duas fileiras no celular, deslizando para o lado
  const colunas = Math.max(2, Math.ceil(total / 2));

  // A entrada e o reflexo das capas rodam uma vez ao aparecer: refeitos quando a seção chega à tela
  useEffect(() => {
    const el = grade.current;
    if (!el) return;
    const observador = new IntersectionObserver(([entrada]) => {
      if (!entrada.isIntersecting) return;
      setNaTela(true);
      observador.disconnect();
    }, { threshold: 0.2 });
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  return (
    <>
      {/* Título no canto, as matérias ao lado; no celular, um embaixo do outro */}
      <div className="relative flex flex-col items-start gap-4 md:flex-row md:items-center md:gap-8">
        <div className="self-center md:self-auto">{titulo}</div>
        <div className="flex flex-col items-start gap-2">
          <div role="group" aria-label={`Elegir ${nomeDoNivel("curso", { minusculo: true })}`} className="flex flex-wrap gap-2">
            {materias.map((m, i) => (
              <button
                key={m.nome}
                type="button"
                aria-pressed={i === indice}
                onClick={() => setIndice(i)}
                className="btn-capa cursor-pointer rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: i === indice ? "var(--accent)" : "var(--bg-surface)",
                  borderColor: i === indice ? "var(--accent)" : "var(--border)",
                  color: i === indice ? "white" : "var(--text-secondary)",
                }}
              >
                {m.nome}
              </button>
            ))}
          </div>
          <p className="pl-1 text-sm" style={{ color: "var(--text-muted)" }} aria-live="polite">
            {total > 0 ? `${total} ${nomeDoNivel("disciplina", { quantidade: total })}` : "Próximamente"}
          </p>
        </div>
      </div>

      <div ref={grade} className="relative">
        {total === 0 ? (
          <p key={materia.nome} className="entra rounded-2xl border border-dashed border-[var(--border)] px-5 py-10 text-center text-sm" style={{ color: "var(--text-secondary)" }}>
            Estamos preparando las {nomeDoNivel("disciplina", { plural: true })} de {materia.nome}. Muy pronto vas a poder estudiarlas aquí.
          </p>
        ) : (
          // A mesma grade stories da plataforma (.stories-ups). A chave refaz a entrada na troca de matéria
          <div
            key={`${materia.nome}-${naTela}`}
            className="stories-ups -mx-4 px-4 py-2 md:mx-0 md:px-0"
            style={{ "--colunas": colunas, "--largura": "36%", "--colunas-desktop": Math.min(6, total), "--largura-desktop": "10.5rem" } as CSSProperties}
          >
            {materia.unidades.map((unidade, i) => (
              <CartaoDaUnidade key={unidade.id} unidade={unidade} ordem={i} cor={cor} onAbrir={(origem) => { setEscolhida({ unidade, origem }); setAberto(true); }} />
            ))}
          </div>
        )}
      </div>

      <DetalheDaUnidade escolhida={escolhida} cor={cor} aberto={aberto} onFechar={() => setAberto(false)} />
    </>
  );
}
