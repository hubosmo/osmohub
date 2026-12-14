"use client";

import { Menu, VolumeX, Volume2, Square, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { Opcao, Questao, AnswerState } from "./QuizPlayerOpcoes";
import { QuestionLayout } from "./QuizPlayerOpcoes";
import { DROPDOWN, DROPDOWN_ORIGIN, FAST } from "@/lib/motion";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { FundoDaMateria, ProgressoPerguntas, coresDaMateria, useTeclasDeResposta, type EstadoPergunta } from "./QuizPlayerAmbiente";

interface Props {
  q: Questao;
  prevQ: Questao | null;
  prevIdx: number | null;
  isMobile: boolean;
  timerDisplay: string;
  // Último minuto: o cronômetro avisa
  urgente: boolean;
  estados: EstadoPergunta[];
  posicao: number;
  // Presente quando a explicação espera o aluno terminar de ler
  onContinuar?: () => void;
  muted: boolean;
  menuOpen: boolean;
  answerState: AnswerState;
  selectedId: string | null;
  wrongIds: Set<string>;
  hideCorrect: boolean;
  isReviewing: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
  onMenuToggle: () => void;
  onMuteToggle: () => void;
  onEndEarly: () => void;
  onAnswer: (o: Opcao) => void;
  onGoBack: () => void;
  onGoForward: () => void;
  onClearPrev: () => void;
}

export function QuizPlayingPhase({
  q, prevQ, prevIdx, isMobile,
  timerDisplay, urgente, estados, posicao, onContinuar, muted, menuOpen,
  answerState, selectedId, wrongIds, hideCorrect,
  isReviewing, canGoBack, canGoForward,
  onMenuToggle, onMuteToggle, onEndEarly, onAnswer, onGoBack, onGoForward, onClearPrev,
}: Props) {
  useTeclasDeResposta(q, answerState === "idle" && !isReviewing && !menuOpen, onAnswer);

  return (
    <div
      className="relative isolate min-h-screen flex flex-col"
      style={{ ...coresDaMateria(q.materia), backgroundColor: "var(--bg-base)" }}
      onClick={() => menuOpen && onMenuToggle()}
    >
      <FundoDaMateria materia={q.materia} />
      {/* ── Barra superior ── */}
      <div
        className="sticky top-0 z-20 flex items-center gap-3 px-4 h-14"
        style={{ backgroundColor: "var(--bg-elevated)", borderBottom: "1px solid var(--border)", color: "var(--text-primary)" }}
      >
        <button
          onClick={(e) => { e.stopPropagation(); onMenuToggle(); }}
          className="h-8 w-8 flex items-center justify-center rounded shrink-0"
        >
          <Menu className="h-5 w-5" />
        </button>

        <ProgressoPerguntas estados={estados} atual={posicao} />

        <span
          className={`text-sm font-mono tabular-nums shrink-0 ${urgente ? "animate-pulse motion-reduce:animate-none font-bold" : ""}`}
          style={urgente ? { color: "var(--error)" } : undefined}
        >
          {timerDisplay}
        </span>

        <button
          onClick={onGoBack}
          disabled={!canGoBack}
          className="h-8 w-8 flex items-center justify-center rounded shrink-0 transition-opacity"
          style={{ opacity: canGoBack ? 1 : 0.3 }}
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <button
          onClick={canGoForward ? onGoForward : undefined}
          disabled={!canGoForward}
          className="h-8 w-8 flex items-center justify-center rounded shrink-0 transition-opacity"
          style={{ opacity: canGoForward ? 1 : 0.3 }}
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* ── Matéria e posição ── */}
      <div className="sticky top-14 z-20 px-4 py-3" style={{ ...VIDRO_FOSCO, borderBottom: "1px solid var(--border)" }}>
        <p className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--accent)" }}>
          {q.materia ? `${q.materia.nome} · ` : ""}Pregunta {posicao + 1} de {estados.length}
        </p>
        {/* Celular: o enunciado de todos os tipos fica aqui (o layout o oculta); no computador ele está no card */}
        {(isReviewing || isMobile || q.tipo === "ESCOLHA_IMAGEM") && (
          <p className="mt-1 text-sm leading-snug max-h-36 overflow-y-auto" style={{ color: isReviewing ? "var(--text-muted)" : "var(--text-primary)" }}>
            {isReviewing ? "← Revisando respuesta anterior." : q.enunciado}
          </p>
        )}
      </div>

      {/* ── Dropdown menu ── */}
      <AnimatePresence>
      {menuOpen && (
        <motion.div
          variants={DROPDOWN} initial="initial" animate="animate" exit="exit"
          transition={FAST}
          className="fixed z-30 left-3 top-16 rounded-xl overflow-hidden shadow-xl"
          style={{ ...DROPDOWN_ORIGIN, border: "1px solid var(--border)", backgroundColor: "var(--bg-surface)", minWidth: 220 }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => { onMuteToggle(); onMenuToggle(); }}
            className="flex items-center gap-3 w-full px-4 py-3 text-sm transition-colors hover:opacity-80"
            style={{ color: "var(--text-primary)" }}
          >
            {muted ? <Volume2 className="h-4 w-4 shrink-0" /> : <VolumeX className="h-4 w-4 shrink-0" />}
            {muted ? "Activar sonidos" : "Silenciar sonidos"}
          </button>
          <button
            onClick={onEndEarly}
            className="flex items-center gap-3 w-full px-4 py-3 text-sm font-medium"
            style={{ color: "#fff", backgroundColor: "#E57373", borderTop: "1px solid var(--border)" }}
          >
            <Square className="h-4 w-4 shrink-0" />
            Terminar este cuestionario
          </button>
        </motion.div>
      )}
      </AnimatePresence>

      {/* ── Slide de questões ── */}
      <div className="flex-1 relative overflow-hidden flex items-center justify-center">
        {/* Questão a sair */}
        {prevQ && prevIdx !== null && (
          <div
            key={`exit-${prevIdx}`}
            className={`absolute inset-0 flex items-center justify-center px-4 py-8 w-full ${isMobile ? "max-w-2xl" : "max-w-5xl"} mx-auto pointer-events-none`}
            style={{ animation: "quiz-slide-out 0.28s cubic-bezier(0.4,0,0.2,1) both", zIndex: 1 }}
            onAnimationEnd={onClearPrev}
          >
            <QuestionLayout q={prevQ} isMobile={isMobile} answerState="idle" selectedId={null} wrongIds={new Set()} onAnswer={() => {}} hideEnunciado />
          </div>
        )}

        {/* Questão a entrar */}
        <div
          key={`enter-${q.id}`}
          data-som="nenhum"
          className={`flex items-center justify-center px-4 py-6 w-full ${isMobile ? "max-w-2xl" : "max-w-5xl"} mx-auto`}
          style={{
            animation: prevQ ? "quiz-slide-in 0.28s cubic-bezier(0.4,0,0.2,1) both" : undefined,
            position: prevQ ? "absolute" : "relative",
            inset: prevQ ? 0 : undefined,
            zIndex: prevQ ? 2 : undefined,
          }}
        >
          <QuestionLayout q={q} isMobile={isMobile} answerState={answerState} selectedId={selectedId} wrongIds={wrongIds} onAnswer={onAnswer} hideCorrect={hideCorrect} hideEnunciado />
        </div>
      </div>

      {onContinuar && (
        <div className="sticky bottom-0 z-20 flex justify-center px-4 py-3" style={{ ...VIDRO_FOSCO, borderTop: "1px solid var(--border)" }}>
          <button
            type="button"
            autoFocus
            onClick={onContinuar}
            className="btn-capa w-full max-w-xs cursor-pointer rounded-xl py-3 text-sm font-bold text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: "var(--accent)" }}
          >
            {posicao + 1 >= estados.length ? "Ver resultado" : "Continuar"}
          </button>
        </div>
      )}
    </div>
  );
}
