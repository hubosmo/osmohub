"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { toggleInSet } from "@/lib/utils";
import { OPCIONES_TIEMPO } from "@/lib/practica";
import { useSom } from "@/hooks/useSom";
import { tocarSom } from "@/lib/sons";
import { registrarTentativaQuiz } from "@/lib/actions/quiz-tentativas";
import { avisarProgresso, marcarOcupado } from "@/lib/conquistas-cliente";
import { ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useIsMobile } from "@/hooks/useIsMobile";
import type { Opcao, Questao, AnswerState } from "./QuizPlayerOpcoes";
import { QuizPlayingPhase } from "./QuizPlayerPlaying";
import { QuizFinishedPhase } from "./QuizPlayerFinished";
import { ACCORDION_OPEN, ACCORDION_CLOSE, ACCORDION_STYLE, STANDARD } from "@/lib/motion";

// ── Tipos ──────────────────────────────────────────────────────────────────────

type QuizData = {
  id: string;
  titulo: string;
  capa_url: string | null;
  questoes: Questao[];
};

interface Props {
  quiz: QuizData;
  backUrl: string;
  initialTime?: number;
  initialExclude?: string[];
  initialAttempts?: number;
  // «Arma tu práctica»: perguntas de vários questionários, na quantidade escolhida e sem gravar tentativa
  maxPreguntas?: number;
  practica?: boolean;
}

// ── Utilitários ────────────────────────────────────────────────────────────────

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function formatTime(secs: number) {
  const m = Math.floor(secs / 60).toString().padStart(2, "0");
  const s = (secs % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

// ── Componente principal ───────────────────────────────────────────────────────

export function QuizPlayer({ quiz, backUrl, initialTime, initialExclude, initialAttempts, maxPreguntas, practica = false }: Props) {
  const router = useRouter();
  const isMobile = useIsMobile();
  const hasInitialConfig = initialTime !== undefined;
  type Phase = "config" | "playing" | "finished";
  const [phase, setPhase] = useState<Phase>(hasInitialConfig ? "playing" : "config");

  const uniqueTermos = [...new Set(
    quiz.questoes.map(q => q.termo).filter((t): t is string => !!t?.trim())
  )];

  const defaultTimeOpt = OPCIONES_TIEMPO.find(o => o.value === initialTime) ?? OPCIONES_TIEMPO[1];
  const [selectedTime, setSelectedTime]     = useState(defaultTimeOpt);
  const [termosExpanded, setTermosExpanded] = useState(false);
  const [deselectedTermos, setDeselectedTermos] = useState<Set<string>>(new Set(initialExclude ?? []));

  function toggleTermo(t: string) {
    setDeselectedTermos(prev => toggleInSet(prev, t));
  }

  const [questions, setQuestions]       = useState<Questao[]>([]);
  const [currentIdx, setCurrentIdx]     = useState(0);
  const [elapsed, setElapsed]           = useState(0);
  // O mesmo botão de som da barra do sistema (lembrado no aparelho)
  const [somAtivo, alternarSom] = useSom();
  const muted = !somAtivo;
  const [menuOpen, setMenuOpen]         = useState(false);
  const [answerState, setAnswerState]   = useState<AnswerState>("idle");
  const [selectedId, setSelectedId]     = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);

  const maxAttempts = initialAttempts ?? 1;
  const [attemptsUsed, setAttemptsUsed] = useState(0);
  const [wrongIds, setWrongIds]         = useState<Set<string>>(new Set());

  const [prevQ, setPrevQ]     = useState<Questao | null>(null);
  const [prevIdx, setPrevIdx] = useState<number | null>(null);

  type HistEntry = { selectedId: string | null; answerState: AnswerState; wrongIds: Set<string> };
  const [answerHistory, setAnswerHistory] = useState<Record<number, HistEntry>>({});
  const [historyIdx, setHistoryIdx]       = useState<number | null>(null);

  const [totalTime, setTotalTime] = useState(0);
  const elapsedRef = useRef(0);
  const answersRef = useRef<Map<string, { opcaoId: string; tentativas: number }>>(new Map());
  const savedRef = useRef(false);

  useEffect(() => {
    if (hasInitialConfig && phase === "playing" && questions.length === 0) {
      startSession();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cronômetro; quando o tempo configurado se esgota, encerra o quiz no próprio tique
  useEffect(() => {
    if (phase !== "playing") return;
    const limit = selectedTime.value * 60;
    const id = setInterval(() => {
      elapsedRef.current += 1;
      setElapsed(elapsedRef.current);
      if (elapsedRef.current >= limit) {
        setTotalTime(elapsedRef.current);
        setPhase("finished");
      }
    }, 1000);
    return () => clearInterval(id);
  }, [phase, selectedTime.value]);

  // Nenhuma comemoração no meio das perguntas
  useEffect(() => {
    marcarOcupado("quiz", phase === "playing");
    return () => marcarOcupado("quiz", false);
  }, [phase]);

  // Grava a tentativa uma única vez ao terminar, qualquer que seja o motivo. Falha aqui não atrapalha o resultado.
  useEffect(() => {
    if (practica || phase !== "finished" || savedRef.current || questions.length === 0) return;
    savedRef.current = true;
    registrarTentativaQuiz({
      quizId: quiz.id,
      questaoIds: questions.map((q) => q.id),
      respostas: [...answersRef.current].map(([questaoId, r]) => ({ questaoId, ...r })),
      tempoSeg: totalTime,
    }).then(avisarProgresso).catch(() => {});
  }, [phase, questions, quiz.id, totalTime, practica]);

  function startSession() {
    const pool = deselectedTermos.size > 0
      ? quiz.questoes.filter(q => q.termo && !deselectedTermos.has(q.termo))
      : quiz.questoes;
    const shuffled = shuffle(pool).slice(0, maxPreguntas ?? selectedTime.questoes);
    setQuestions(shuffled);
    setCurrentIdx(0);
    elapsedRef.current = 0;
    answersRef.current = new Map();
    savedRef.current = false;
    setElapsed(0);
    setCorrectCount(0);
    setAnswerState("idle");
    setSelectedId(null);
    setPrevQ(null);
    setPrevIdx(null);
    setAnswerHistory({});
    setHistoryIdx(null);
    setPhase("playing");
  }

  function goBack() {
    const from = historyIdx ?? currentIdx;
    if (from > 0) setHistoryIdx(from - 1);
  }

  function goForward() {
    if (historyIdx === null) return;
    if (historyIdx < currentIdx - 1) setHistoryIdx(historyIdx + 1);
    else setHistoryIdx(null); // volta à questão atual (não respondida)
  }

  const advanceQuestion = useCallback(() => {
    setHistoryIdx(null);
    setCurrentIdx((idx) => {
      setPrevQ(questions[idx] ?? null);
      setPrevIdx(idx);
      if (idx + 1 >= questions.length) {
        setTotalTime(elapsed);
        setPhase("finished");
        return idx;
      }
      return idx + 1;
    });
    setAnswerState("idle");
    setSelectedId(null);
    setAttemptsUsed(0);
    setWrongIds(new Set());
  }, [questions, elapsed]);

  const handleAnswer = useCallback((opcao: Opcao) => {
    if (answerState !== "idle") return;
    if (wrongIds.has(opcao.id)) return;
    setSelectedId(opcao.id);
    if (opcao.correta) {
      if (!muted) tocarSom("certo");
      setAnswerState("correct");
      const questaoAtual = questions[currentIdx];
      if (questaoAtual) answersRef.current.set(questaoAtual.id, { opcaoId: opcao.id, tentativas: attemptsUsed + 1 });
      setAnswerHistory(prev => ({ ...prev, [currentIdx]: { selectedId: opcao.id, answerState: "correct", wrongIds: new Set() } }));
      setCorrectCount((c) => c + 1);
      setTimeout(advanceQuestion, 1200);
    } else {
      if (!muted) tocarSom("errado");
      const newUsed = attemptsUsed + 1;
      setAttemptsUsed(newUsed);
      // Questões com ≤2 opções (V/F, imagem binária) sempre têm 1 tentativa — a 2ª seria garantida
      const effectiveMaxAttempts = (questions[currentIdx]?.opcoes.length ?? 0) <= 2 ? 1 : maxAttempts;
      if (effectiveMaxAttempts >= 2 && newUsed < effectiveMaxAttempts) {
        setAnswerState("wrong");
        setWrongIds((prev) => new Set([...prev, opcao.id]));
        setTimeout(() => { setAnswerState("idle"); setSelectedId(null); }, 700);
      } else {
        const finalWrongIds = new Set([...wrongIds, opcao.id]);
        const questaoAtual = questions[currentIdx];
        if (questaoAtual) answersRef.current.set(questaoAtual.id, { opcaoId: opcao.id, tentativas: newUsed });
        setAnswerHistory(prev => ({ ...prev, [currentIdx]: { selectedId: opcao.id, answerState: "wrong", wrongIds: finalWrongIds } }));
        setAnswerState("wrong");
        // Com explicação, a tela espera o botão «Continuar»
        if (!questaoAtual?.explicacao) setTimeout(advanceQuestion, 2200);
      }
    }
  }, [answerState, muted, attemptsUsed, maxAttempts, wrongIds, currentIdx, advanceQuestion]); // eslint-disable-line react-hooks/exhaustive-deps

  // Sair da sessão é voltar no histórico, nunca empilhar o tema de novo: senão o «voltar» do aparelho reabre o
  // questionário já terminado. Sem página anterior (endereço aberto direto), troca a sessão pelo destino.
  function salir() {
    if (window.history.length > 1) router.back();
    else router.replace(backUrl);
  }

  function endEarly() {
    setTotalTime(elapsed);
    setPhase("finished");
    setMenuOpen(false);
  }

  // ── Fase config ──
  if (phase === "config") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8" style={{ backgroundColor: "var(--bg-base)" }}>
        <div className="w-full max-w-md rounded-2xl overflow-hidden shadow-xl" style={{ border: "1px solid var(--border)", backgroundColor: "var(--bg-surface)" }}>
          {quiz.capa_url && (
            <div className="relative h-32 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={quiz.capa_url} alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, transparent 40%, var(--bg-surface))" }} />
            </div>
          )}
          <div className="px-6 pb-6 pt-4">
            <span className="inline-block text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded mb-2" style={{ backgroundColor: "var(--accent)", color: "#fff" }}>
              Cuestionario
            </span>
            <h1 className="text-lg font-bold mb-5 leading-snug" style={{ color: "var(--text-primary)" }}>{quiz.titulo}</h1>

            <p className="text-sm font-semibold mb-3" style={{ color: "var(--text-primary)" }}>¿Cuánto tiempo quieres estudiar?</p>
            <div className="flex gap-2 mb-6">
              {OPCIONES_TIEMPO.map((opt) => (
                <button key={opt.value} onClick={() => setSelectedTime(opt)} className="btn-capa flex-1 py-2 rounded-full text-sm font-medium transition-all"
                  style={{ border: `2px solid ${selectedTime.value === opt.value ? "var(--accent)" : "var(--border)"}`, backgroundColor: selectedTime.value === opt.value ? "var(--accent)" : "transparent", color: selectedTime.value === opt.value ? "#fff" : "var(--text-secondary)" }}>
                  {opt.label}
                </button>
              ))}
            </div>

            <button onClick={startSession} data-som="clique" className="btn-capa w-full py-3 rounded-xl font-bold text-sm uppercase tracking-wide text-white mb-4 transition-opacity hover:opacity-90" style={{ backgroundColor: "var(--accent)" }}>
              Comenzar a estudiar ▶ {selectedTime.label}
            </button>

            {uniqueTermos.length > 0 && (
              <div>
                <button onClick={() => setTermosExpanded((v) => !v)} className="flex items-center gap-2 text-sm w-full py-2" style={{ borderTop: "1px solid var(--border)", color: "var(--text-secondary)" }}>
                  <span className="flex-1 text-left">
                    Lo que aprenderás
                    {deselectedTermos.size > 0 && (
                      <span className="ml-2 text-xs px-1.5 py-0.5 rounded-full" style={{ backgroundColor: "color-mix(in srgb, var(--accent) 15%, transparent)", color: "var(--accent)" }}>
                        {uniqueTermos.length - deselectedTermos.size}/{uniqueTermos.length}
                      </span>
                    )}
                  </span>
                  <ChevronRight className="h-4 w-4 transition-transform shrink-0" style={{ transform: termosExpanded ? "rotate(90deg)" : "none" }} />
                </button>
                <AnimatePresence initial={false}>
                {termosExpanded && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={ACCORDION_OPEN} exit={ACCORDION_CLOSE} transition={STANDARD} style={ACCORDION_STYLE}>
                    <div className="pt-3 pb-1">
                      <p className="text-xs mb-3" style={{ color: "var(--text-muted)" }}>Haz clic para quitar contenido de la sesión de estudio:</p>
                      <div className="flex flex-wrap gap-1.5">
                        {uniqueTermos.map((t) => {
                          const active = !deselectedTermos.has(t);
                          return (
                            <button key={t} onClick={() => toggleTermo(t)} className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full transition-all"
                              style={{ border: `1px solid ${active ? "var(--accent)" : "var(--border)"}`, color: active ? "var(--accent)" : "var(--text-muted)", backgroundColor: active ? "color-mix(in srgb, var(--accent) 10%, transparent)" : "transparent", textDecoration: active ? "none" : "line-through", opacity: active ? 1 : 0.5 }}>
                              <span className="h-3 w-3 rounded-full border flex items-center justify-center shrink-0" style={{ borderColor: active ? "var(--accent)" : "var(--text-muted)", fontSize: 9 }}>{active ? "●" : ""}</span>
                              {t}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
        <button onClick={salir} className="mt-6 text-sm" style={{ color: "var(--text-muted)" }}>← Volver{backUrl.startsWith("/cuestionarios") ? "" : " al tema"}</button>
      </div>
    );
  }

  // ── Fase playing ──
  if (phase === "playing") {
    const q = questions[currentIdx];
    if (!q) return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "var(--bg-base)" }}>
        <div className="h-8 w-8 rounded-full border-2 animate-spin" style={{ borderColor: "var(--accent)", borderTopColor: "transparent" }} />
      </div>
    );
    const hideCorrect = maxAttempts >= 2 && attemptsUsed < maxAttempts;

    const isReviewing  = historyIdx !== null;
    const histEntry    = historyIdx !== null ? answerHistory[historyIdx] : null;
    const displayQ     = isReviewing ? (questions[historyIdx!] ?? q) : q;
    const dispAnswer   : AnswerState = isReviewing ? (histEntry?.answerState ?? "correct") : answerState;
    const dispSelected = isReviewing ? (histEntry?.selectedId ?? null) : selectedId;
    const dispWrongIds = isReviewing ? (histEntry?.wrongIds ?? new Set<string>()) : wrongIds;
    const canGoBack    = (historyIdx ?? currentIdx) > 0;
    const canGoForward = isReviewing;

    return (
      <QuizPlayingPhase
        q={displayQ}
        prevQ={isReviewing ? null : prevQ}
        prevIdx={isReviewing ? null : prevIdx}
        isMobile={isMobile}
        timerDisplay={formatTime(Math.max(0, selectedTime.value * 60 - elapsed))}
        urgente={selectedTime.value * 60 - elapsed <= 60}
        estados={questions.map((_, i) => answerHistory[i]?.answerState === "correct" ? "correct" : answerHistory[i] ? "wrong" : null)}
        posicao={historyIdx ?? currentIdx}
        onContinuar={!isReviewing && answerState === "wrong" && answerHistory[currentIdx] && questions[currentIdx]?.explicacao ? advanceQuestion : undefined}
        muted={muted} menuOpen={menuOpen}
        answerState={dispAnswer} selectedId={dispSelected} wrongIds={dispWrongIds}
        hideCorrect={hideCorrect}
        isReviewing={isReviewing}
        canGoBack={canGoBack}
        canGoForward={canGoForward}
        onMenuToggle={() => setMenuOpen((v) => !v)}
        onMuteToggle={alternarSom}
        onEndEarly={endEarly}
        onAnswer={isReviewing ? () => {} : handleAnswer}
        onGoBack={goBack}
        onGoForward={goForward}
        onClearPrev={() => { setPrevQ(null); setPrevIdx(null); }}
      />
    );
  }

  // ── Fase finished ──
  const pct        = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
  const wrongCount = questions.length - correctCount;
  // Sem resposta (tempo esgotado ou fim antecipado) também conta para repassar
  const revisar    = wrongCount === 0 ? questions : questions.filter((_, i) => answerHistory[i]?.answerState !== "correct");
  const termos     = [...new Set(revisar.map((q) => q.termo).filter((t): t is string => !!t))];
  return (
    <QuizFinishedPhase
      titulo={quiz.titulo}
      termos={termos}
      pct={pct} correctCount={correctCount} wrongCount={wrongCount}
      totalTime={formatTime(totalTime)}
      onRetry={startSession}
      onBack={salir}
      textoVoltar={practica ? "Volver a Cuestionarios" : backUrl.startsWith("/cuestionarios") ? "Volver al cuestionario" : "Volver al tema"}
    />
  );
}
