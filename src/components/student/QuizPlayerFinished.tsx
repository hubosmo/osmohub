"use client";

import { useRef, useEffect, useState } from "react";
import { Check, Clock, X } from "lucide-react";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { PONTUACAO_APROVACAO } from "@/lib/progresso";
import { tocarSom } from "@/lib/sons";
import { useUser } from "@/components/providers/UserProvider";
import { useIsMobile } from "@/hooks/useIsMobile";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { MARCA } from "@/lib/brand";
import { fonteCapa } from "./fonte-capa";
import { MedidorOxigeno, BolhasSubindo } from "./QuizResultadoVisual";

// ── Fase de resultados ─────────────────────────────────────────────────────────

interface Props {
  titulo: string;
  // «Términos cubiertos» a mostrar: os das perguntas erradas ou, se acertou tudo, todos
  termos: string[];
  pct: number;
  correctCount: number;
  wrongCount: number;
  totalTime: string;
  onRetry: () => void;
  onBack: () => void;
  textoVoltar: string;
}

const PHRASES: Record<string, { heading: string; sub: string }> = {
  perfect: { heading: "¡Perfecto,",    sub: "Respondiste todo correctamente. ¡Eres un crack!" },
  great:   { heading: "¡Excelente,",   sub: "Dominas este tema. ¡Sigue así!" },
  good:    { heading: "¡Bien hecho,",  sub: "Buen desempeño. ¡Sigue practicando!" },
  ok:      { heading: "¡Vas bien,",    sub: "Ya casi. Un poco más de práctica y lo tendrás." },
  low:     { heading: "¡Ánimo,",       sub: "Estudia un poco más y lo vas a lograr." },
};

function getPhraseKey(pct: number) {
  if (pct === 100) return "perfect";
  if (pct >= 90)  return "great";
  if (pct >= 70)  return "good";
  if (pct >= 50)  return "ok";
  return "low";
}

export function QuizFinishedPhase({ titulo, termos, pct, correctCount, wrongCount, totalTime, onRetry, onBack, textoVoltar }: Props) {
  const { userName }  = useUser();
  const isMobile      = useIsMobile();
  const firstName     = userName.split(" ")[0];
  const [goingBack, setGoingBack] = useState(false);
  const aprovado      = pct >= PONTUACAO_APROVACAO;
  const cor           = aprovado ? "var(--success)" : "var(--error)";
  const letraCapa     = MARCA.recursos.tituloCapa ? fonteCapa.className : "font-bold";
  const phrase        = PHRASES[getPhraseKey(pct)];

  // Fanfarra da aprovação, uma vez só (o ref segura a repetição do modo estrito)
  const tocou = useRef(false);
  useEffect(() => {
    if (tocou.current || pct < PONTUACAO_APROVACAO) return;
    tocou.current = true;
    tocarSom("aprovado");
  }, [pct]);

  return (
    <div
      className={`min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden ${isMobile ? "py-6" : "py-12"}`}
      style={{ backgroundColor: "var(--bg-base)" }}
    >
      {/* Imagem de fundo: no celular fica maior que a tela para ainda aparecer atrás do card menor */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/Burbujas%20anat%C3%B3micas%20llenas%20de%20ternura.webp"
        alt=""
        aria-hidden="true"
        className="absolute pointer-events-none select-none"
        style={{
          width: isMobile ? "170vw" : "55vw",
          maxWidth: "none",
          height: "auto",
          opacity: 0.25,
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          maskImage: "radial-gradient(ellipse 75% 80% at 50% 50%, black 55%, transparent 92%)",
          WebkitMaskImage: "radial-gradient(ellipse 75% 80% at 50% 50%, black 55%, transparent 92%)",
        }}
      />

      {aprovado && <BolhasSubindo />}

      <div
        className={`entra w-full rounded-2xl text-center shadow-xl ${isMobile ? "max-w-[18rem] p-5" : "max-w-sm p-7"}`}
        style={{ ...VIDRO_FOSCO, border: "1px solid var(--border)", position: "relative", zIndex: 50 }}
      >
        <p className="mb-3 line-clamp-2 text-[11px] font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
          {titulo}
        </p>

        {/* Saudação no estilo das capas */}
        <h2 className={`titulo-capa mx-auto mb-4 ${letraCapa}`}>
          <span className="titulo-capa-cima"><span className="texto-reflexo">{phrase.heading}</span></span>{" "}
          <span className="titulo-capa-baixo"><span className="texto-reflexo">{firstName}!</span></span>
        </h2>

        <MedidorOxigeno pct={pct} cor={cor} detalhe={`${correctCount} de ${correctCount + wrongCount}`} compacto={isMobile} />

        <p className="mt-3">
          <span className={`inline-block -rotate-2 rounded-full px-4 py-1 text-xs uppercase tracking-widest text-white ${letraCapa}`} style={{ backgroundColor: cor }}>
            {aprovado ? "Aprobado" : "A repasar"}
          </span>
        </p>
        <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>{phrase.sub}</p>

        <div className="mt-3 flex items-center justify-center gap-4 text-sm font-semibold tabular-nums">
          <span className="flex items-center gap-1" style={{ color: "var(--text-primary)" }}>
            <Clock className="h-4 w-4" aria-hidden="true" /> {totalTime}
            <span className="sr-only">de tiempo</span>
          </span>
          <span className="flex items-center gap-1" style={{ color: "var(--success)" }}>
            <Check className="h-4 w-4" aria-hidden="true" /> {correctCount}
            <span className="sr-only">correctas</span>
          </span>
          <span className="flex items-center gap-1" style={{ color: wrongCount > 0 ? "var(--error)" : "var(--text-muted)" }}>
            <X className="h-4 w-4" aria-hidden="true" /> {wrongCount}
            <span className="sr-only">incorrectas</span>
          </span>
        </div>

        {termos.length > 0 && (
          <div className="mt-4 pt-3" style={{ borderTop: "1px solid var(--border)" }}>
            <p className="mb-2 text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
              {wrongCount === 0 ? "Dominaste" : "Para repasar"}
            </p>
            <ul className="flex max-h-24 flex-wrap justify-center gap-1.5 overflow-y-auto">
              {termos.map((termo) => (
                <li
                  key={termo}
                  className="rounded-full border px-2.5 py-1 text-xs"
                  style={{
                    borderColor: wrongCount === 0 ? "var(--success)" : "var(--accent)",
                    color: "var(--text-primary)",
                    backgroundColor: `color-mix(in srgb, ${wrongCount === 0 ? "var(--success)" : "var(--accent)"} 12%, transparent)`,
                  }}
                >
                  {termo}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-5 flex flex-col gap-2">
          <button
            onClick={onRetry}
            data-som="clique"
            className={`btn-capa w-full rounded-xl font-bold text-sm text-white ${isMobile ? "py-2.5" : "py-3"} transition-opacity hover:opacity-90`}
            style={{ backgroundColor: "var(--accent)" }}
          >
            Volver a intentar
          </button>
          <LoadingButton
            variant="secondary"
            loading={goingBack}
            loadingText="Volviendo…"
            onClick={() => { setGoingBack(true); onBack(); }}
          >
            {textoVoltar}
          </LoadingButton>
        </div>
      </div>
    </div>
  );
}
