"use client";

import React from "react";
import { AtlasImageViewer } from "@/components/student/AtlasImageViewer";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import type { Materia } from "@/lib/db/materias";

// ── Tipos compartilhados ───────────────────────────────────────────────────────

export type Opcao = { id: string; texto: string; imagem_url: string | null; correta: boolean };
export type Questao = {
  id: string;
  enunciado: string;
  tipo: string;
  imagem_url: string | null;
  explicacao: string | null;
  termo: string | null;
  opcoes: Opcao[];
  // Matéria do questionário de origem: cor e fundo da tela
  materia?: Materia;
};
export type AnswerState = "idle" | "correct" | "wrong";

export type OpcaoProps = {
  opcoes: Opcao[];
  answerState: AnswerState;
  selectedId: string | null;
  onAnswer: (o: Opcao) => void;
  wrongIds?: Set<string>;
  hideCorrect?: boolean;
};

export type QLProps = {
  q: Questao;
  isMobile: boolean;
  answerState: AnswerState;
  selectedId: string | null;
  wrongIds: Set<string>;
  onAnswer: (o: Opcao) => void;
  hideCorrect?: boolean;
  hideEnunciado?: boolean;
};

// ── Estilos de opção ───────────────────────────────────────────────────────────

export function opcaoStyle(
  op: Opcao,
  answerState: AnswerState,
  selectedId: string | null,
  wrongIds?: Set<string>,
  hideCorrect?: boolean,
): React.CSSProperties {
  const isSelected = op.id === selectedId;
  const wasWrong   = wrongIds?.has(op.id) ?? false;
  if (answerState === "idle") {
    if (wasWrong) return { border: "1px solid var(--error)", backgroundColor: "color-mix(in srgb, var(--error) 7%, transparent)", color: "var(--text-primary)", opacity: 0.5 };
    return { border: "1px solid var(--border)", backgroundColor: "var(--bg-elevated)", color: "var(--text-primary)" };
  }
  if (answerState === "correct" && isSelected) return { border: "2px solid var(--success)", backgroundColor: "color-mix(in srgb, var(--success) 13%, transparent)", color: "var(--text-primary)" };
  if (answerState === "wrong") {
    if (isSelected) return { border: "2px solid var(--error)", backgroundColor: "color-mix(in srgb, var(--error) 13%, transparent)", color: "var(--text-primary)" };
    if (op.correta && !hideCorrect) return { border: "2px solid var(--success)", backgroundColor: "color-mix(in srgb, var(--success) 13%, transparent)", color: "var(--text-primary)" };
    if (wasWrong) return { border: "1px solid var(--error)", backgroundColor: "color-mix(in srgb, var(--error) 7%, transparent)", color: "var(--text-primary)", opacity: 0.5 };
    return { border: "1px solid var(--border)", backgroundColor: "var(--bg-elevated)", color: "var(--text-primary)", opacity: 0.4 };
  }
  return { border: "1px solid var(--border)", backgroundColor: "var(--bg-elevated)", color: "var(--text-primary)" };
}

// Movimento da opção escolhida
function classeResposta(op: Opcao, answerState: AnswerState, selectedId: string | null) {
  if (op.id !== selectedId || answerState === "idle") return "";
  return answerState === "correct" ? "resposta-certa" : "resposta-errada";
}

const ESTOURO = [[-34, -26], [-8, -38], [22, -30], [38, -6], [28, 26], [-30, 20]];

// Bolhas que saem da resposta certa
function EstouroDeBolhas({ visivel }: { visivel: boolean }) {
  if (!visivel) return null;
  return (
    <span aria-hidden="true" className="pointer-events-none absolute right-8 top-1/2">
      {ESTOURO.map(([x, y]) => (
        <span
          key={`${x}${y}`}
          className="bolha-estouro absolute h-2.5 w-2.5 rounded-full"
          style={{ backgroundColor: "var(--success)", "--x": `${x}px`, "--y": `${y}px` } as React.CSSProperties}
        />
      ))}
    </span>
  );
}

const ESTILO_LETRA: React.CSSProperties = { backgroundColor: "var(--accent-subtle)", color: "var(--accent)" };

// ── Layout de questão ──────────────────────────────────────────────────────────

export function QuestionLayout({ q, isMobile, answerState, selectedId, wrongIds, onAnswer, hideCorrect, hideEnunciado }: QLProps) {
  const showExplicacao = answerState === "wrong" && !hideCorrect && q.explicacao;

  // ── ESCOLHA_IMAGEM: enunciado na barra sticky, opções como cards grandes ──
  if (q.tipo === "ESCOLHA_IMAGEM") {
    return (
      <div className="w-full flex flex-col gap-6">
        {/* imagem de contexto do enunciado, se existir */}
        {q.imagem_url && (
          <div className="w-full max-w-sm mx-auto rounded-xl overflow-hidden" style={{ border: "1px solid var(--border)" }}>
            <AtlasImageViewer src={q.imagem_url} alt="" />
          </div>
        )}
        <ImageOpcoesLarge
          opcoes={q.opcoes}
          answerState={answerState}
          selectedId={selectedId}
          onAnswer={onAnswer}
          wrongIds={wrongIds}
          hideCorrect={hideCorrect}
          isMobile={isMobile}
        />
        {showExplicacao && <Explicacao text={q.explicacao!} />}
      </div>
    );
  }

  // ── Desktop: dois colunas para MULTIPLA_ESCOLHA e VERDADEIRO_FALSO ──
  if (!isMobile) {
    return (
      <div className="flex gap-8 w-full items-stretch">

        {/* Coluna esquerda: imagem de contexto OU card de enunciado */}
        <div className="flex-1 shrink-0" style={{ maxWidth: "48%" }}>
          {q.imagem_url ? (
            <div className="rounded-2xl overflow-hidden h-full" style={{ border: "1px solid var(--border)" }}>
              <AtlasImageViewer src={q.imagem_url} alt="" />
            </div>
          ) : (
            <div
              className="rounded-2xl p-8 h-full flex flex-col justify-center"
              style={{ ...VIDRO_FOSCO, border: "1px solid var(--border)" }}
            >
              <p className="text-xl leading-relaxed font-semibold" style={{ color: "var(--accent)" }}>
                {q.enunciado}
              </p>
            </div>
          )}
        </div>

        {/* Coluna direita: enunciado (só se tiver imagem de contexto) + opções */}
        <div className="flex-1 flex flex-col justify-center gap-4">
          {q.imagem_url && !hideEnunciado && (
            <p className="text-base leading-relaxed font-medium" style={{ color: "var(--accent)" }}>
              {q.enunciado}
            </p>
          )}
          <div>
            {q.tipo === "VERDADEIRO_FALSO" && <VFOpcoes    opcoes={q.opcoes} answerState={answerState} selectedId={selectedId} onAnswer={onAnswer} wrongIds={wrongIds} hideCorrect={hideCorrect} />}
            {q.tipo === "MULTIPLA_ESCOLHA" && <MultiOpcoes opcoes={q.opcoes} answerState={answerState} selectedId={selectedId} onAnswer={onAnswer} wrongIds={wrongIds} hideCorrect={hideCorrect} />}
          </div>
          {showExplicacao && <Explicacao text={q.explicacao!} />}
        </div>
      </div>
    );
  }

  // ── Mobile: coluna única ──
  return (
    <div className="flex flex-col items-center w-full">
      {q.imagem_url && (
        <div className="w-full rounded-xl overflow-hidden mb-5" style={{ border: "1px solid var(--border)" }}>
          <AtlasImageViewer src={q.imagem_url} alt="" />
        </div>
      )}
      {!hideEnunciado && (
        <p className="text-base text-center leading-relaxed mb-6 max-w-sm" style={{ color: "var(--accent)", fontWeight: 500 }}>
          {q.enunciado}
        </p>
      )}
      <div className="w-full">
        {q.tipo === "VERDADEIRO_FALSO" && <VFOpcoes    opcoes={q.opcoes} answerState={answerState} selectedId={selectedId} onAnswer={onAnswer} wrongIds={wrongIds} hideCorrect={hideCorrect} />}
        {q.tipo === "MULTIPLA_ESCOLHA" && <MultiOpcoes opcoes={q.opcoes} answerState={answerState} selectedId={selectedId} onAnswer={onAnswer} wrongIds={wrongIds} hideCorrect={hideCorrect} />}
        {q.tipo === "ESCOLHA_IMAGEM"   && <ImageOpcoesLarge opcoes={q.opcoes} answerState={answerState} selectedId={selectedId} onAnswer={onAnswer} wrongIds={wrongIds} hideCorrect={hideCorrect} isMobile />}
      </div>
      {showExplicacao && <Explicacao text={q.explicacao!} />}
    </div>
  );
}

function Explicacao({ text }: { text: string }) {
  return (
    <div className="mt-4 w-full rounded-xl p-4 text-sm" style={{ backgroundColor: "color-mix(in srgb, var(--error) 10%, var(--bg-surface))", border: "1px solid var(--error)", color: "var(--text-secondary)" }}>
      {text}
    </div>
  );
}

// ── Tipos de opção ─────────────────────────────────────────────────────────────

export function VFOpcoes({ opcoes, answerState, selectedId, onAnswer, wrongIds, hideCorrect }: OpcaoProps) {
  const vf = opcoes.length === 2 ? opcoes : [
    { id: "V", texto: "Verdadero", imagem_url: null, correta: false },
    { id: "F", texto: "Falso",     imagem_url: null, correta: false },
  ];
  const letters = ["V", "F"];
  return (
    <div className="flex flex-col gap-3">
      {vf.map((op, i) => (
        <button
          key={op.id}
          onClick={() => onAnswer(op)}
          disabled={answerState !== "idle" || (wrongIds?.has(op.id) ?? false)}
          className={`relative w-full flex items-center gap-4 px-5 py-4 rounded-xl text-sm font-semibold uppercase tracking-wide transition-all text-left ${classeResposta(op, answerState, selectedId)}`}
          style={{ ...VIDRO_FOSCO, ...opcaoStyle(op, answerState, selectedId, wrongIds, hideCorrect) }}
        >
          <span
            className="shrink-0 h-8 w-8 rounded-lg flex items-center justify-center text-sm font-bold"
            style={ESTILO_LETRA}
          >
            {letters[i]}
          </span>
          {op.texto}
          <EstouroDeBolhas visivel={answerState === "correct" && op.id === selectedId} />
        </button>
      ))}
    </div>
  );
}

const OPTION_LETTERS = ["A", "B", "C", "D", "E"];

export function MultiOpcoes({ opcoes, answerState, selectedId, onAnswer, wrongIds, hideCorrect }: OpcaoProps) {
  return (
    <div className="flex flex-col gap-2">
      {opcoes.map((op, i) => (
        <button
          key={op.id}
          onClick={() => onAnswer(op)}
          disabled={answerState !== "idle" || (wrongIds?.has(op.id) ?? false)}
          className={`relative w-full flex items-center gap-4 px-4 py-3 rounded-xl text-sm text-left transition-all ${classeResposta(op, answerState, selectedId)}`}
          style={{ ...VIDRO_FOSCO, ...opcaoStyle(op, answerState, selectedId, wrongIds, hideCorrect) }}
        >
          <span
            className="shrink-0 h-7 w-7 rounded-md flex items-center justify-center text-xs font-bold"
            style={ESTILO_LETRA}
          >
            {OPTION_LETTERS[i] ?? String.fromCharCode(65 + i)}
          </span>
          {op.texto}
          <EstouroDeBolhas visivel={answerState === "correct" && op.id === selectedId} />
        </button>
      ))}
    </div>
  );
}

function imgOpcaoStyle(
  op: Opcao,
  answerState: AnswerState,
  selectedId: string | null,
  wrongIds?: Set<string>,
  hideCorrect?: boolean,
): React.CSSProperties {
  const isSelected = op.id === selectedId;
  const wasWrong   = wrongIds?.has(op.id) ?? false;
  if (answerState === "idle") {
    if (wasWrong) return { border: "3px solid var(--error)", opacity: 0.5 };
    return { border: "3px solid transparent" };
  }
  if (answerState === "correct" && isSelected) return { border: "3px solid var(--success)" };
  if (answerState === "wrong") {
    if (isSelected) return { border: "3px solid var(--error)" };
    if (op.correta && !hideCorrect) return { border: "3px solid var(--success)" };
    if (wasWrong) return { border: "3px solid var(--error)", opacity: 0.5 };
    return { border: "3px solid transparent", opacity: 0.4 };
  }
  return { border: "3px solid transparent" };
}

// Cards grandes para ESCOLHA_IMAGEM
function ImageOpcoesLarge({ opcoes, answerState, selectedId, onAnswer, wrongIds, hideCorrect, isMobile }: OpcaoProps & { isMobile?: boolean }) {
  const cols = opcoes.length === 3 ? 3 : 2;
  // Celular: 2 e 3 imagens ficam uma abaixo da outra (2 um pouco maiores); 4 ou mais ficam em grade de 2 colunas
  const empilhar = isMobile && (opcoes.length === 2 || opcoes.length === 3);
  const larguraEmpilhada = opcoes.length === 2 ? "72%" : "48%";
  return (
    <div
      style={
        empilhar
          ? { display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem" }
          : { display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: isMobile ? "0.75rem" : "1rem" }
      }
    >
      {opcoes.map((op) => (
        <button
          key={op.id}
          onClick={() => onAnswer(op)}
          disabled={answerState !== "idle" || (wrongIds?.has(op.id) ?? false)}
          className={`rounded-2xl overflow-hidden text-left transition-all flex flex-col ${classeResposta(op, answerState, selectedId)}`}
          style={{
            ...imgOpcaoStyle(op, answerState, selectedId, wrongIds, hideCorrect),
            backgroundColor: "var(--bg-surface)",
            ...(empilhar ? { width: larguraEmpilhada } : {}),
          }}
        >
          <div className="w-full overflow-hidden">
            {op.imagem_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={op.imagem_url} alt="" className="w-full h-auto" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span className="text-xs" style={{ color: "var(--text-muted)" }}>Sin imagen</span>
              </div>
            )}
          </div>
          {op.texto && (
            <p className="px-3 py-2 text-sm font-medium text-center" style={{ color: "var(--text-primary)" }}>
              {op.texto}
            </p>
          )}
        </button>
      ))}
    </div>
  );
}

// mantido para compatibilidade (não usado no player, mas pode ser usado em outros contextos)
export function ImageOpcoes({ opcoes, answerState, selectedId, onAnswer, wrongIds, hideCorrect }: OpcaoProps) {
  return (
    <ImageOpcoesLarge
      opcoes={opcoes}
      answerState={answerState}
      selectedId={selectedId}
      onAnswer={onAnswer}
      wrongIds={wrongIds}
      hideCorrect={hideCorrect}
    />
  );
}
