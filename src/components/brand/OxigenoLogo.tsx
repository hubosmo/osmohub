"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { OXIGENO_LOGO } from "./oxigeno-contornos";

const [VB_X, VB_Y, VB_W, VB_H] = OXIGENO_LOGO.viewBox.split(" ").map(Number);

// Nome do nível embaixo do "o₂" (manual da marca, "Variaciones"): alinhado à direita com o fim do "o"
// (x 447.6 no desenho) e logo abaixo da linha de base (y 142). Medidas tiradas dos contornos.
const NIVEL_DIREITA = `${(((VB_X + VB_W - 447.6) / VB_W) * 100).toFixed(2)}%`;
const NIVEL_TOPO = `${(((146 - VB_Y) / VB_H) * 100).toFixed(2)}%`;

// Animação de entrada: "Oxígen" aparece letra a letra (máquina de escrever), o "o" cai e quica,
// e o "2" surge por último com um pequeno salto.
const INICIO = 0.15;   // espera antes da primeira letra (s)
const POR_LETRA = 0.12; // intervalo entre letras (s)
const FIM_TEXTO = INICIO + OXIGENO_LOGO.letras.length * POR_LETRA;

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
    </svg>
  );

  if (!mostrarNivel) return svg;
  return (
    <span className="relative inline-block align-middle leading-none">
      {svg}
      <motion.span
        aria-hidden
        className="logo-nivel absolute font-bold whitespace-nowrap overflow-hidden text-ellipsis text-right"
        style={{
          right: NIVEL_DIREITA,
          top: NIVEL_TOPO,
          maxWidth: "94%",
          fontSize: Math.max(10, Math.round(height * 0.26)),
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
