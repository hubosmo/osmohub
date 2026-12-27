"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Award, BookOpen, ClipboardCheck, Flame, GraduationCap, PlayCircle, Target, Trophy, type LucideIcon } from "lucide-react";
import type { IconeConquista, NivelConquista } from "@/lib/conquistas";
import { NIVEIS } from "./niveis";

const ICONES: Record<IconeConquista, LucideIcon> = {
  video: PlayCircle,
  lectura: BookOpen,
  cuestionario: ClipboardCheck,
  perfecto: Target,
  tema: GraduationCap,
  racha: Flame,
  up: Trophy,
  nivel: Award,
};

// Pontas alternando dois raios, para o hexágono e a roseta
const poligono = (pontas: number, fora: number, dentro: number) =>
  Array.from({ length: pontas }, (_, i) => {
    const angulo = (i / pontas) * Math.PI * 2 - Math.PI / 2;
    const raio = i % 2 === 0 ? fora : dentro;
    return `${(50 + raio * Math.cos(angulo)).toFixed(1)},${(46 + raio * Math.sin(angulo)).toFixed(1)}`;
  }).join(" ");

const FORMAS: Record<Exclude<NivelConquista, "paso">, string> = {
  dominio: poligono(6, 44, 44),
  hito: poligono(24, 46, 39),
};

// Medalha com fita: redonda, hexagonal ou em roseta conforme o nível. Entra girando; `atraso` escalona várias.
export function SeloDeConquista({ icone, nivel, tamanho, atraso = 0, parado = false }: { icone: IconeConquista; nivel: NivelConquista; tamanho: number; atraso?: number; parado?: boolean }) {
  const reduzido = useReducedMotion();
  const gradiente = useId();
  const Icone = ICONES[icone];
  const v = NIVEIS[nivel];
  const preenchimento = { fill: `url(#${gradiente})`, stroke: v.escura };

  return (
    <motion.span
      aria-hidden="true"
      className="relative inline-block shrink-0"
      style={{ width: tamanho, height: tamanho * 1.14, filter: `drop-shadow(0 0 ${tamanho / 7}px color-mix(in srgb, ${v.cor} 65%, transparent))` }}
      initial={reduzido || parado ? false : { scale: 0, rotate: -200 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 16, delay: atraso }}
    >
      <svg viewBox="0 0 100 114" className="h-full w-full">
        <defs>
          <linearGradient id={gradiente} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" style={{ stopColor: v.clara }} />
            <stop offset="0.55" style={{ stopColor: v.cor }} />
            <stop offset="1" style={{ stopColor: v.escura }} />
          </linearGradient>
        </defs>
        <path d="M24 66 L12 108 L28 100 L38 113 L50 74 Z" fill="var(--accent)" />
        <path d="M76 66 L88 108 L72 100 L62 113 L50 74 Z" style={{ fill: "color-mix(in srgb, var(--accent) 70%, black)" }} />
        {nivel === "paso" ? <circle cx="50" cy="46" r="42" style={preenchimento} strokeWidth="3" /> : <polygon points={FORMAS[nivel]} style={preenchimento} strokeWidth="3" strokeLinejoin="round" />}
        <circle cx="50" cy="46" r="30" fill="none" style={{ stroke: v.clara }} strokeWidth="2.5" />
      </svg>
      <Icone
        className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2"
        strokeWidth={2.4}
        style={{ top: `${(46 / 114) * 100}%`, width: tamanho * 0.4, height: tamanho * 0.4, color: "color-mix(in srgb, " + v.escura + " 60%, black)" }}
      />
    </motion.span>
  );
}
