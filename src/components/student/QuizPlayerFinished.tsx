"use client";

import { useRef, useEffect, useState } from "react";
import { Trophy, X } from "lucide-react";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { PONTUACAO_APROVACAO } from "@/lib/progresso";
import { tocarSom } from "@/lib/sons";
import { useUser } from "@/components/providers/UserProvider";
import { useIsMobile } from "@/hooks/useIsMobile";

// ── Confete ────────────────────────────────────────────────────────────────────

function ConfettiEffect() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;

    const COLORS = ["#3b82f6", "#22c55e", "#f59e0b", "#ec4899", "#a855f7", "#06b6d4", "#f97316"];

    type P = { x: number; y: number; vx: number; vy: number; color: string; size: number; rot: number; rotV: number };
    const particles: P[] = Array.from({ length: 150 }, () => ({
      x:     Math.random() * canvas.width,
      y:     -20 - Math.random() * 300,
      vx:    (Math.random() - 0.5) * 4,
      vy:    2.5 + Math.random() * 3,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      size:  7 + Math.random() * 9,
      rot:   Math.random() * Math.PI * 2,
      rotV:  (Math.random() - 0.5) * 0.18,
    }));

    const t0 = Date.now();
    let raf: number;

    function draw() {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const elapsed = Date.now() - t0;
      const alpha   = elapsed < 2500 ? 1 : Math.max(0, 1 - (elapsed - 2500) / 1500);
      if (alpha <= 0) return;

      for (const p of particles) {
        p.x   += p.vx;
        p.y   += p.vy;
        p.vy  += 0.06;
        p.vx  += (Math.random() - 0.5) * 0.1;
        p.rot += p.rotV;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      }
      raf = requestAnimationFrame(draw);
    }

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none" style={{ zIndex: 40 }} />;
}

// ── Fase de resultados ─────────────────────────────────────────────────────────

interface Props {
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

export function QuizFinishedPhase({ pct, correctCount, wrongCount, totalTime, onRetry, onBack, textoVoltar }: Props) {
  const { userName }  = useUser();
  const isMobile      = useIsMobile();
  const firstName     = userName.split(" ")[0];
  const [goingBack, setGoingBack] = useState(false);
  const R             = 44;
  const C             = 2 * Math.PI * R;
  const ringOffset    = C * (1 - pct / 100);
  const ringColor     = pct >= PONTUACAO_APROVACAO ? "var(--success)" : "var(--error)";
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
        src="/Burbujas%20anat%C3%B3micas%20llenas%20de%20ternura.png"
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

      {pct >= PONTUACAO_APROVACAO && <ConfettiEffect />}

      <div
        className={`w-full rounded-2xl text-center shadow-xl ${isMobile ? "max-w-[18rem] p-5" : "max-w-sm p-8"}`}
        style={{ border: "1px solid var(--border)", backgroundColor: "var(--bg-surface)", position: "relative", zIndex: 50 }}
      >
        {/* Saudação personalizada */}
        <p className={`font-bold uppercase tracking-widest ${isMobile ? "text-[10px] mb-2" : "text-xs mb-3"}`} style={{ color: "var(--text-muted)" }}>
          Cuestionario completado
        </p>
        <h2 className={`font-black leading-snug ${isMobile ? "text-xl mb-3" : "text-2xl mb-5"}`} style={{ color: "var(--text-primary)" }}>
          {phrase.heading}{" "}
          <span style={{ color: "var(--accent)" }}>{firstName}!</span>
        </h2>

        {/* Ring de progresso SVG */}
        <div className="flex justify-center mb-3">
          <div className="relative inline-flex items-center justify-center">
            <svg width={isMobile ? 84 : 112} height={isMobile ? 84 : 112} viewBox="0 0 112 112">
              <circle cx={56} cy={56} r={R} fill="none" stroke="var(--border)" strokeWidth={7} />
              <circle
                cx={56} cy={56} r={R}
                fill="none"
                stroke={ringColor}
                strokeWidth={7}
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={ringOffset}
                transform="rotate(-90 56 56)"
                style={{ transition: "stroke-dashoffset 1s ease-out" }}
              />
            </svg>
            <div className="absolute flex items-center justify-center">
              {pct >= PONTUACAO_APROVACAO
                ? <Trophy className={isMobile ? "h-6 w-6" : "h-8 w-8"} style={{ color: "var(--success)" }} />
                : <X      className={isMobile ? "h-6 w-6" : "h-8 w-8"} style={{ color: "var(--error)" }} />}
            </div>
          </div>
        </div>

        {/* Percentagem */}
        <p className={`font-black mb-1 tabular-nums ${isMobile ? "text-3xl" : "text-4xl"}`} style={{ color: "var(--text-primary)" }}>
          {pct}%
        </p>

        {/* Frase de desempenho */}
        <p className={`text-sm leading-relaxed ${isMobile ? "mb-4" : "mb-6"}`} style={{ color: "var(--text-secondary)" }}>
          {phrase.sub}
        </p>

        {/* Stats */}
        <div
          className={`flex justify-around rounded-xl ${isMobile ? "mb-4 py-3" : "mb-8 py-4"}`}
          style={{ backgroundColor: "var(--bg-elevated)", border: "1px solid var(--border)" }}
        >
          <div className="text-center">
            <p className="text-xl font-bold tabular-nums" style={{ color: "var(--success)" }}>{correctCount}</p>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>Correctas</p>
          </div>
          <div className="w-px self-stretch" style={{ backgroundColor: "var(--border)" }} />
          <div className="text-center">
            <p className="text-xl font-bold tabular-nums" style={{ color: wrongCount > 0 ? "var(--error)" : "var(--text-muted)" }}>
              {wrongCount}
            </p>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>Incorrectas</p>
          </div>
          <div className="w-px self-stretch" style={{ backgroundColor: "var(--border)" }} />
          <div className="text-center">
            <p className="text-xl font-bold tabular-nums" style={{ color: "var(--text-primary)" }}>{totalTime}</p>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>Tiempo</p>
          </div>
        </div>

        <div className="flex flex-col gap-2">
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
