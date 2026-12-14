"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "framer-motion";

const INSPIRA_MS = 320;
// Para onde vai cada bolha solta no clique (em cqw, a partir do centro)
const BOLHAS = [[-18, -14], [-8, -21], [9, -20], [19, -11], [-20, 6], [20, 8], [-10, 19], [11, 18]];

// Núcleo do átomo: esfera que respira (como inspirar e expirar), com o clarão crescendo junto. Com `onAbrir` ele é um
// segredo clicável: inspira, solta bolhas e avisa onde está, para o popup sair dali.
// As animações ficam em globals.css; com menos movimento, fica parado.
export function NucleoDoAtomo({ rotulo, onAbrir }: { rotulo?: string; onAbrir?: (centro: { x: number; y: number }) => void }) {
  const [folego, setFolego] = useState(0);
  const reduzir = useReducedMotion();
  const espera = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (espera.current) clearTimeout(espera.current); }, []);

  function clicar(el: HTMLElement) {
    if (!onAbrir) return;
    const r = el.getBoundingClientRect();
    const centro = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    if (espera.current) clearTimeout(espera.current);
    if (reduzir) return onAbrir(centro);
    setFolego((n) => n + 1);
    espera.current = setTimeout(() => onAbrir(centro), INSPIRA_MS);
  }

  const esfera = (
    <span key={folego} className={`absolute inset-0 block ${folego ? "nucleo-inspira" : ""}`}>
      <span className="atomo-respira absolute inset-0 block">
        <span className="atomo-clarao absolute -inset-[35%] rounded-full opacity-80" style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--accent) 70%, transparent) 30%, transparent 70%)" }} />
        <span
          className="absolute inset-0 rounded-full"
          style={{
            background: "radial-gradient(circle at 32% 26%, color-mix(in srgb, var(--accent) 40%, white), var(--accent) 46%, color-mix(in srgb, var(--accent) 35%, black))",
            boxShadow: "0 0 5cqw var(--accent), inset -1.5cqw -2cqw 4cqw rgba(0,0,0,0.35), inset 0.6cqw 0.8cqw 2cqw rgba(255,255,255,0.3)",
          }}
        />
        <span className="absolute inset-0 flex items-center justify-center text-[7cqw] font-bold text-white" style={{ textShadow: "0 2px 8px rgba(0,0,0,0.35)" }}>
          O<sub className="text-[0.6em]">2</sub>
        </span>
      </span>
    </span>
  );

  return (
    <span className="pointer-events-none absolute left-1/2 top-1/2 z-10 block h-[22cqw] w-[22cqw] -translate-x-1/2 -translate-y-1/2">
      {onAbrir ? (
        <button type="button" onClick={(e) => clicar(e.currentTarget)} aria-label={rotulo} aria-haspopup="dialog" className="pointer-events-auto absolute inset-0 block cursor-pointer rounded-full transition-[scale] duration-200 hover:scale-110">
          {esfera}
        </button>
      ) : (
        <span aria-hidden="true">{esfera}</span>
      )}
      {folego > 0 && BOLHAS.map(([x, y], i) => (
        <span
          key={`${folego}-${i}`}
          aria-hidden="true"
          className="nucleo-bolha absolute left-1/2 top-1/2 block rounded-full border border-white/60 opacity-0"
          style={{ width: `${2 + (i % 3)}cqw`, height: `${2 + (i % 3)}cqw`, backgroundColor: "color-mix(in srgb, var(--accent) 70%, white)", "--x": `${x}cqw`, "--y": `${y}cqw`, animationDelay: `${(i % 4) * 40}ms` } as CSSProperties}
        />
      ))}
    </span>
  );
}
