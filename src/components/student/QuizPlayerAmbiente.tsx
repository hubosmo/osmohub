"use client";

import { createElement, useEffect, type CSSProperties } from "react";
import { FundoDeTela } from "@/components/student/FundoDeTela";
import { iconeDaMateria } from "@/components/student/PortadaMateria";
import { corValida } from "@/lib/brand";
import { corLegivel } from "@/lib/cor";
import type { Materia } from "@/lib/db/materias";
import type { Opcao, Questao } from "./QuizPlayerOpcoes";

// Ambiente da tela de perguntas: cor e fundo da matéria, progresso em bolhas e respostas pelo teclado.

// Sobrescreve a cor de destaque só dentro da tela da pergunta
export function coresDaMateria(materia: Pick<Materia, "cor"> | undefined): CSSProperties {
  const escolhida = corValida(materia?.cor);
  if (!escolhida) return {};
  const cor = corLegivel(escolhida);
  return {
    "--accent": cor,
    "--accent-hover": `color-mix(in srgb, ${cor} 85%, black)`,
    "--accent-subtle": `color-mix(in srgb, ${cor} 13%, transparent)`,
  } as CSSProperties;
}

const BOLHAS = Array.from({ length: 12 }, (_, i) => ({
  esquerda: (i * 41 + 7) % 100,
  lado: 10 + ((i * 17) % 30),
  duracao: 14 + ((i * 5) % 11),
}));

// Fundo gerado da matéria; se a área tiver imagem enviada no admin, ela cobre este
export function FundoDaMateria({ materia }: { materia: Materia | undefined }) {
  return (
    <>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-20 overflow-hidden" style={{ background: "linear-gradient(160deg, color-mix(in srgb, var(--accent) 22%, transparent), transparent 65%)" }}>
        {materia &&
          createElement(iconeDaMateria(materia.nome), {
            className: "absolute -bottom-10 -right-8 h-80 w-80 -rotate-12",
            style: { color: "var(--accent)", opacity: 0.12 },
            weight: "duotone",
          })}
        {BOLHAS.map((b, i) => (
          <span
            key={i}
            className="bolha-resultado absolute rounded-full border"
            style={{
              left: `${b.esquerda}%`, width: b.lado, height: b.lado,
              // Atraso negativo: já começam espalhadas pela tela
              animationDuration: `${b.duracao}s`, animationDelay: `-${(i * 3) % b.duracao}s`,
              animationIterationCount: "infinite", animationTimingFunction: "linear",
              borderColor: "color-mix(in srgb, var(--accent) 45%, transparent)",
              backgroundColor: "color-mix(in srgb, var(--accent) 12%, transparent)",
            }}
          />
        ))}
      </div>
      <FundoDeTela fundo={materia?.fundo} classe="fundo-area" />
    </>
  );
}

export type EstadoPergunta = "correct" | "wrong" | null;

const MAXIMO_EM_BOLHAS = 20;

// Uma bolha por pergunta (verde, vermelha ou vazia); com muitas perguntas, volta a ser barra
export function ProgressoPerguntas({ estados, atual }: { estados: EstadoPergunta[]; atual: number }) {
  const respondidas = estados.filter(Boolean).length;
  const rotulo = `${respondidas} de ${estados.length} respondidas`;

  if (estados.length > MAXIMO_EM_BOLHAS) {
    return (
      <div role="img" aria-label={rotulo} className="flex-1 h-2 rounded-full overflow-hidden" style={{ backgroundColor: "var(--bg-surface)" }}>
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${(respondidas / estados.length) * 100}%`, backgroundColor: "var(--accent)" }} />
      </div>
    );
  }

  return (
    <div role="img" aria-label={rotulo} className="flex flex-1 items-center gap-1.5">
      {estados.map((estado, i) => {
        const cor = estado === "correct" ? "var(--success)" : estado === "wrong" ? "var(--error)" : i === atual ? "var(--accent)" : "var(--border)";
        return (
          <span
            key={i}
            className={`aspect-square max-w-3.5 flex-1 rounded-full border-2 transition-all ${i === atual ? "scale-125" : ""}`}
            style={{ borderColor: cor, backgroundColor: estado ? cor : "transparent" }}
          />
        );
      })}
    </div>
  );
}

// Teclado no computador: 1 a 5 escolhem a opção; em verdadeiro ou falso, também V e F
export function useTeclasDeResposta(q: Questao, ativo: boolean, onAnswer: (o: Opcao) => void) {
  useEffect(() => {
    if (!ativo) return;
    function aoTeclar(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const tecla = e.key.toLowerCase();
      let opcao: Opcao | undefined = q.opcoes[Number(tecla) - 1];
      if (q.tipo === "VERDADEIRO_FALSO" && (tecla === "v" || tecla === "f")) {
        opcao = q.opcoes.find((o) => o.texto.trim().toLowerCase().startsWith(tecla));
      }
      if (opcao) onAnswer(opcao);
    }
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [q, ativo, onAnswer]);
}
