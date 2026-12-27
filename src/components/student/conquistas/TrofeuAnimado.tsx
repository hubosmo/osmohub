"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { NivelConquista } from "@/lib/conquistas";
import { NIVEIS } from "./niveis";

// Folhas do louro em arco, do pé da taça até a altura das alças; o ramo direito é o espelho do esquerdo
const FOLHAS = Array.from({ length: 8 }, (_, i) => {
  const angulo = ((112 + i * 15) * Math.PI) / 180;
  // Arredondado: servidor e navegador diferem nas últimas casas do cosseno, e o React acusaria a diferença
  const fixo = (v: number) => Math.round(v * 100) / 100;
  return { x: fixo(120 + 82 * Math.cos(angulo)), y: fixo(66 + 74 * Math.sin(angulo)), giro: 112 + i * 15 + 90, tamanho: fixo(13 - i * 0.7), i };
});

function Ramo({ animar }: { animar: boolean }) {
  return (
    <>
      {FOLHAS.map((f) => (
        <g key={f.i} transform={`translate(${f.x} ${f.y}) rotate(${f.giro})`}>
          <motion.g
            initial={animar ? { scale: 0, opacity: 0 } : false}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 320, damping: 14, delay: 0.45 + f.i * 0.06 }}
          >
            <ellipse cx={0} cy={-6} rx={f.tamanho} ry={f.tamanho * 0.36} transform="rotate(-28 0 -6)" fill="var(--accent)" />
            <ellipse cx={0} cy={6} rx={f.tamanho} ry={f.tamanho * 0.36} transform="rotate(28 0 6)" fill="color-mix(in srgb, var(--accent) 65%, black)" />
          </motion.g>
        </g>
      ))}
    </>
  );
}

// Estrela de cinco pontas centrada em (x, y)
const estrela = (x: number, y: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const angulo = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const raio = i % 2 === 0 ? r : r * 0.45;
    return `${(x + raio * Math.cos(angulo)).toFixed(1)},${(y + raio * Math.sin(angulo)).toFixed(1)}`;
  }).join(" ");

// A taça evolui com o nível: bronze simples com uma estrela; prata com alças, átomo e louros; ouro ainda com três
// estrelas no topo.
export function TrofeuAnimado({ nivel, compacto = false }: { nivel: NivelConquista; compacto?: boolean }) {
  const v = NIVEIS[nivel];
  const simples = nivel === "paso";
  const animar = !useReducedMotion();
  const ouro = useId();

  return (
    <svg viewBox="0 0 240 160" aria-hidden="true" className={`overflow-visible ${compacto ? "h-16 w-24 sm:h-24 sm:w-36" : nivel === "hito" ? "h-36 w-52 sm:h-44 sm:w-64" : "h-32 w-48 sm:h-40 sm:w-60"}`}>
      <defs>
        <linearGradient id={ouro} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: v.clara }} />
          <stop offset="0.5" style={{ stopColor: v.cor }} />
          <stop offset="1" style={{ stopColor: v.escura }} />
        </linearGradient>
      </defs>

      {!simples && (
        <>
          <Ramo animar={animar} />
          <g transform="translate(240 0) scale(-1 1)">
            <Ramo animar={animar} />
          </g>
        </>
      )}

      {/* Entra pulando e depois fica flutuando */}
      <motion.g
        initial={animar ? { scale: 0, y: 40 } : false}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 240, damping: 11, delay: 0.15 }}
      >
        <motion.g animate={animar ? { y: [0, -5, 0] } : undefined} transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut", delay: 1.2 }}>
          {!simples && (
            <>
              <path d="M78 24 H52 C50 58 66 74 92 76 L90 64 C74 62 65 52 64 35 H80 Z" fill={`url(#${ouro})`} />
              <path d="M162 24 H188 C190 58 174 74 148 76 L150 64 C166 62 175 52 176 35 H160 Z" fill={`url(#${ouro})`} />
            </>
          )}
          <path d="M74 14 H166 C166 62 148 92 127 98 L130 122 H110 L113 98 C92 92 74 62 74 14 Z" fill={`url(#${ouro})`} />
          <rect x="68" y="8" width="104" height="11" rx="5.5" fill={`url(#${ouro})`} />
          <path d="M96 122 H144 L150 138 H90 Z" fill={`url(#${ouro})`} />
          <rect x="82" y="138" width="76" height="12" rx="4" style={{ fill: v.escura }} />
          <path d="M86 26 C88 54 96 72 108 84" fill="none" stroke="white" strokeWidth="5" strokeLinecap="round" opacity="0.45" />
          {simples ? (
            <polygon points={estrela(120, 50, 19)} style={{ fill: v.escura }} />
          ) : (
            <>
              <g fill="none" style={{ stroke: v.escura }} strokeWidth="2.6">
                <ellipse cx="120" cy="50" rx="24" ry="9" />
                <ellipse cx="120" cy="50" rx="24" ry="9" transform="rotate(60 120 50)" />
                <ellipse cx="120" cy="50" rx="24" ry="9" transform="rotate(120 120 50)" />
              </g>
              <circle cx="120" cy="50" r="5" style={{ fill: v.escura }} />
            </>
          )}
          {nivel === "hito" &&
            [[92, -8, 9], [120, -16, 14], [148, -8, 9]].map(([x, y, r]) => (
              <polygon key={x} points={estrela(x, y, r)} style={{ fill: `url(#${ouro})`, stroke: v.escura }} strokeWidth="1.5" />
            ))}
        </motion.g>
      </motion.g>
    </svg>
  );
}
