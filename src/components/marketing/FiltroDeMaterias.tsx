"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { nomeDoNivel } from "@/lib/brand";
import type { UnidadePublica } from "@/lib/db/portada";
import { CartaoDaUnidade } from "./CartaoDaUnidade";
import { DetalheDaUnidade } from "./DetalheDaUnidade";
import type { MateriaDaPortada } from "./montar-materias";

// Uma matéria por vez: os botões trocam as capas mostradas. Tocar numa capa abre o popup dela
export function FiltroDeMaterias({ materias }: { materias: MateriaDaPortada[] }) {
  const [indice, setIndice] = useState(0);
  // A unidade fica guardada ao fechar, para o popup não esvaziar durante a saída
  const [escolhida, setEscolhida] = useState<UnidadePublica | null>(null);
  const [aberto, setAberto] = useState(false);
  const [naTela, setNaTela] = useState(false);
  const grade = useRef<HTMLDivElement>(null);
  const materia = materias[indice];
  const cor = materia.cor ?? "var(--accent)";
  const total = materia.unidades.length;
  // Duas fileiras no celular; uma capa só fica numa coluna, para sair no centro
  const colunas = total === 1 ? 1 : Math.max(2, Math.ceil(total / 2));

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
      <div role="group" aria-label={`Elegir ${nomeDoNivel("curso", { minusculo: true })}`} className="relative flex flex-wrap justify-center gap-2">
        {materias.map((m, i) => (
          <button
            key={m.nome}
            type="button"
            aria-pressed={i === indice}
            onClick={() => setIndice(i)}
            className="btn-capa cursor-pointer rounded-xl border px-5 py-2.5 text-sm font-semibold transition-colors"
            style={i === indice
              ? { backgroundColor: "var(--accent)", borderColor: "var(--accent)", color: "white" }
              : { backgroundColor: "var(--bg-surface)", borderColor: "var(--border)", color: "var(--text-secondary)" }}
          >
            {m.nome}
          </button>
        ))}
      </div>

      <p className="relative text-center text-sm" style={{ color: "var(--text-muted)" }} aria-live="polite">
        {total} {nomeDoNivel("disciplina", { quantidade: total })}
      </p>

      <div ref={grade} className="relative">
        {/* A mesma grade stories da plataforma (.stories-ups). A chave refaz a entrada na troca de matéria */}
        <div
          key={`${materia.nome}-${naTela}`}
          className="stories-ups -mx-4 px-4 py-2 [justify-content:safe_center] md:mx-0 md:px-0"
          style={{ "--colunas": colunas, "--largura": colunas > 2 ? "44%" : "calc(50% - 0.375rem)", "--colunas-desktop": Math.min(4, total) } as CSSProperties}
        >
          {materia.unidades.map((unidade, i) => (
            <CartaoDaUnidade key={unidade.id} unidade={unidade} ordem={i} cor={cor} onAbrir={() => { setEscolhida(unidade); setAberto(true); }} />
          ))}
        </div>
      </div>

      <DetalheDaUnidade unidade={escolhida} materia={materia.nome} aberto={aberto} onFechar={() => setAberto(false)} />
    </>
  );
}
