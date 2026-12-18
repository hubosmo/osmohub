"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { fonteCapa } from "@/components/student/fonte-capa";
import { OXIGENO_LOGO } from "./oxigeno-contornos";

const [VB_X, VB_Y, VB_W, VB_H] = OXIGENO_LOGO.viewBox.split(" ").map(Number);

// Nome do nível embaixo do "o₂" (manual da marca, "Variaciones"): alinhado à direita com o fim do "o"
// (x 447.6 no desenho) e abaixo da linha de base (y 142), com folga para não encostar no "o". Medidas tiradas dos contornos.
const NIVEL_DIREITA = `${(((VB_X + VB_W - 447.6) / VB_W) * 100).toFixed(2)}%`;
const NIVEL_TOPO = `${(((170 - VB_Y) / VB_H) * 100).toFixed(2)}%`;

// Animação de entrada: "Oxígen" aparece letra a letra (máquina de escrever), o "o" cai e quica,
// e o "2" surge por último com um pequeno salto. Junto com o "o", começa um reflexo que atravessa as letras uma vez e está passando quando o "2" surge.
const INICIO = 0.15;   // espera antes da primeira letra (s)
const POR_LETRA = 0.12; // intervalo entre letras (s)
const FIM_TEXTO = INICIO + OXIGENO_LOGO.letras.length * POR_LETRA;
const FAIXA = VB_W * 0.25; // largura do reflexo, em unidades do desenho
const INCLINACAO = VB_H * 0.4; // o quanto a faixa desce, o que a deixa inclinada
// Por ser inclinada, a faixa precisa começar antes e terminar depois do desenho com esta folga; sem ela, o "2"
// (embaixo, à direita) ficava tingido depois que o reflexo passava
const FOLGA = (INCLINACAO * VB_H) / FAIXA;

export interface OxigenoLogoProps {
  width?: number;
  className?: string;
  // Cor do "Oxígen". Padrão: var(--logo-texto) (branco no escuro, azul-noite no claro)
  color?: string;
  // Cor do "o₂". Padrão: var(--accent), que muda com a cor da disciplina aberta (manual da marca, "Variaciones")
  accentColor?: string;
  animated?: boolean;
  // Escreve embaixo do "o₂" o nome do nível aberto (variável --marca-nivel, posta por CorDoCurso). Fora de um
  // curso com cor, a variável não existe e não aparece nada.
  mostrarNivel?: boolean;
}

export function OxigenoLogo({ width = 160, className, color, accentColor, animated = false, mostrarNivel = false }: OxigenoLogoProps) {
  const height = Math.round((width / VB_W) * VB_H);
  // O servidor não sabe se o aluno pediu menos movimento: o estado inicial (invisível) depende só de `animated`,
  // e o destino é sempre o logo inteiro. Com menos movimento, ele chega lá na hora (sem isso o logo ficava invisível).
  const reduzirMovimento = useReducedMotion();
  const animar = animated;
  const na = <T,>(t: T) => (reduzirMovimento ? { duration: 0 } : t);
  const corTexto = color ?? "var(--logo-texto)";
  const corDestaque = accentColor ?? "var(--accent)";
  const reflexo = `${useId()}-reflexo`;

  const svg = (
    <svg viewBox={OXIGENO_LOGO.viewBox} width={width} height={height} className={cn(className)} role="img" aria-label="Oxígeno">
      {OXIGENO_LOGO.letras.map((d, i) => (
        <motion.path
          key={i}
          d={d}
          style={{ fill: corTexto }}
          // Máquina de escrever: cada letra "bate" de uma vez (opacidade quase instantânea), com um leve assentar
          initial={animar ? { opacity: 0, y: 4 } : false}
          animate={{ opacity: 1, y: 0 }}
          // O atraso vai em cada propriedade: com transição por propriedade, o `delay` da raiz não é herdado
          transition={na({
            opacity: { delay: INICIO + i * POR_LETRA, duration: 0.05 },
            y: { delay: INICIO + i * POR_LETRA, duration: 0.2, ease: "easeOut" },
          })}
        />
      ))}

      {/* "o": cai de cima e quica ao chegar */}
      <motion.path
        d={OXIGENO_LOGO.o}
        style={{ fill: corDestaque }}
        initial={animar ? { opacity: 0, y: -46 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={na({
          opacity: { delay: FIM_TEXTO + 0.1, duration: 0.12 },
          y: { delay: FIM_TEXTO + 0.1, type: "spring", stiffness: 420, damping: 11 },
        })}
      />

      {/* "2": surge por último, crescendo a partir do canto do "o" */}
      <motion.path
        d={OXIGENO_LOGO.dois}
        style={{ fill: corDestaque, transformBox: "fill-box", transformOrigin: "0% 0%" }}
        initial={animar ? { opacity: 0, scale: 0.2 } : false}
        animate={{ opacity: 1, scale: 1 }}
        transition={na({ delay: FIM_TEXTO + 0.55, type: "spring", stiffness: 380, damping: 13 })}
      />

      {/* Reflexo: as mesmas letras por cima, pintadas com uma faixa de luz que atravessa da esquerda para a direita.
          Antes e depois a faixa está fora do desenho, e não aparece nada */}
      {animar && (
        <>
          <defs>
            <motion.linearGradient
              id={reflexo}
              gradientUnits="userSpaceOnUse"
              y1={VB_Y}
              y2={VB_Y + INCLINACAO}
              initial={{ x1: VB_X - FAIXA - FOLGA, x2: VB_X - FOLGA }}
              animate={{ x1: VB_X + VB_W + FOLGA, x2: VB_X + VB_W + FOLGA + FAIXA }}
              transition={na({ delay: FIM_TEXTO + 0.05, duration: 1, ease: "easeInOut" })}
            >
              <stop offset="0" style={{ stopColor: "var(--luz-gelo)", stopOpacity: 0 }} />
              <stop offset="0.35" style={{ stopColor: "var(--luz-gelo)" }} />
              <stop offset="0.65" style={{ stopColor: "var(--luz-lilas)" }} />
              <stop offset="1" style={{ stopColor: "var(--luz-lilas)", stopOpacity: 0 }} />
            </motion.linearGradient>
          </defs>
          <g aria-hidden="true" fill={`url(#${reflexo})`}>
            {[...OXIGENO_LOGO.letras, OXIGENO_LOGO.o, OXIGENO_LOGO.dois].map((d, i) => (
              <path key={i} d={d} />
            ))}
          </g>
        </>
      )}
    </svg>
  );

  if (!mostrarNivel) return svg;
  return (
    <span className="relative inline-block align-middle leading-none">
      {svg}
      <motion.span
        aria-hidden
        className={`logo-nivel ${fonteCapa.className} absolute whitespace-nowrap overflow-hidden text-ellipsis text-right`}
        style={{
          right: NIVEL_DIREITA,
          top: NIVEL_TOPO,
          maxWidth: "94%",
          fontSize: Math.max(9, Math.round(height * 0.28)),
          lineHeight: 1,
          color: corDestaque,
        }}
        initial={animar ? { opacity: 0, y: -3 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={na({ delay: FIM_TEXTO + 0.75, duration: 0.3, ease: "easeOut" })}
      />
    </span>
  );
}
