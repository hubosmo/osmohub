"use client";

import { useState } from "react";
import { QuestionLayout, type Questao } from "@/components/student/QuizPlayerOpcoes";
import { coresDaMateria } from "@/components/student/QuizPlayerAmbiente";
import { useIsMobile } from "@/hooks/useIsMobile";
import type { ExemploDoPasso } from "@/lib/brand";
import { tocarSom } from "@/lib/sons";

type Props = Extract<ExemploDoPasso, { tipo: "cuestionario" }>;

// Uma pergunta no mesmo desenho do questionário da plataforma, na cor da matéria: enunciado de um lado e
// alternativas do outro (no celular, um embaixo do outro)
export function CuestionarioDoExemplo({ cor, pregunta, opciones, correcta, explicacion }: Props) {
  const [escolhida, setEscolhida] = useState<string | null>(null);
  const celular = useIsMobile(640);
  const questao: Questao = {
    id: "exemplo", enunciado: pregunta, tipo: "MULTIPLA_ESCOLHA", imagem_url: null, explicacao: null, termo: null,
    opcoes: opciones.map((texto, i) => ({ id: String(i), texto, imagem_url: null, correta: i === correcta })),
  };
  const estado = escolhida === null ? "idle" : Number(escolhida) === correcta ? "correct" : "wrong";

  // Os mesmos toques de acerto e erro do questionário; o `tocarSom` respeita o som desligado no aparelho
  function responder(id: string) {
    if (escolhida !== null) return;
    setEscolhida(id);
    tocarSom(Number(id) === correcta ? "certo" : "errado");
  }

  return (
    <div className="flex w-full flex-col gap-2 px-2 sm:gap-3" style={coresDaMateria({ cor: cor ?? null })}>
      {/* No celular, respiros menores que os do player para a pergunta caber no popup sem rolar */}
      <div className="max-sm:[&_button]:py-1.5 max-sm:[&_p]:mb-2 max-sm:[&_p]:text-sm max-sm:[&_p]:leading-snug">
        <QuestionLayout q={questao} isMobile={celular} answerState={estado} selectedId={escolhida} wrongIds={new Set()} onAnswer={(o) => responder(o.id)} />
      </div>
      {/* A explicação vem centralizada embaixo dos dois lados (no player ela fica sob as alternativas). O espaço
          fica reservado desde o começo para a pergunta e as alternativas não subirem ao responder */}
      <div aria-live="polite" className="flex min-h-16 flex-col items-center gap-2 sm:min-h-[5.25rem] sm:gap-3">
        {estado === "wrong" && (
          <p className="entra mx-auto max-w-md rounded-xl px-3 py-2 text-center text-xs sm:px-5 sm:py-3 sm:text-sm" style={{ backgroundColor: "color-mix(in srgb, var(--error) 10%, var(--bg-surface))", border: "1px solid var(--error)", color: "var(--text-secondary)" }}>
            {explicacion}
          </p>
        )}
        {estado !== "idle" && (
          <div className="entra flex flex-wrap items-center justify-center gap-3 text-sm">
            <strong style={{ color: estado === "correct" ? "var(--success)" : "var(--error)" }}>{estado === "correct" ? "¡Bien!" : "Casi."}</strong>
            <button type="button" onClick={() => setEscolhida(null)} className="cursor-pointer font-semibold underline" style={{ color: "var(--text-primary)" }}>Probar otra vez</button>
          </div>
        )}
      </div>
    </div>
  );
}
