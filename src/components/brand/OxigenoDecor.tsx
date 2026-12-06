"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";

// Decoração das telas de login da Oxígeno (AuthShell), na cor de destaque (var(--accent)).
// Tudo atrás do conteúdo e sem receber cliques.

// Camadas de ondas vermelhas no canto inferior esquerdo.
// Entrada: as camadas sobem do canto uma após a outra (de trás para a frente, como uma maré)
// e o fio claro da borda se desenha por último.
const CAMADAS = [
  { d: "M 0 60 C 140 120, 300 210, 700 280 L 0 280 Z", opacidade: 0.35 },
  { d: "M 0 120 C 160 160, 340 230, 620 280 L 0 280 Z", opacidade: 0.5 },
  { d: "M 0 180 C 150 205, 300 250, 480 280 L 0 280 Z", opacidade: 0.8 },
];

export function OxigenoOndas() {
  const reduzir = useReducedMotion();
  return (
    <svg
      className="absolute bottom-0 left-0 pointer-events-none"
      style={{ width: "min(46rem, 70vw)", height: "min(18rem, 34vh)" }}
      viewBox="0 0 700 280"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="oxi-onda" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" style={{ stopColor: "var(--accent)", stopOpacity: 0.55 }} />
          <stop offset="70%" style={{ stopColor: "var(--accent)", stopOpacity: 0.12 }} />
          <stop offset="100%" style={{ stopColor: "var(--accent)", stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      {CAMADAS.map((c, i) => (
        <motion.path
          key={i}
          d={c.d}
          fill="url(#oxi-onda)"
          initial={reduzir ? false : { opacity: 0, x: -120, y: 90 }}
          animate={{ opacity: c.opacidade, x: 0, y: 0 }}
          transition={{ delay: 0.2 + i * 0.18, duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        />
      ))}
      {/* Fio claro na borda da onda de cima: desenha-se depois que as camadas chegam */}
      <motion.path
        d="M 0 60 C 140 120, 300 210, 700 280"
        fill="none"
        style={{ stroke: "var(--accent)" }}
        strokeWidth="1.2"
        initial={reduzir ? false : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 0.5 }}
        transition={{ delay: 1.1, duration: 1.2, ease: "easeInOut" }}
      />
    </svg>
  );
}

// Linha com um átomo de oxigênio no centro, entre o logo e o slogan (modelo de Bohr: núcleo + 2 elétrons na
// camada interna e 6 na externa). Núcleo e órbitas na cor de destaque; elétrons na cor do texto do logo.
// Entrada, depois da animação do logo (atraso em segundos): o núcleo surge, as órbitas se desenham, os elétrons
// aparecem e a linha sai do átomo para as pontas, que somem num degradê. Depois as camadas giram devagar,
// cada uma num sentido.
const CX = 180;
const CY = 30;
const NUCLEO = 5.5;
const CAMADAS_ATOMO = [
  { raio: 12, eletrons: 2, volta: 9, sentido: 1 },
  { raio: 22, eletrons: 6, volta: 16, sentido: -1 },
] as const;
const RAIO_ELETRON = 2.6;
const INICIO_LINHA = 30; // do centro do átomo até onde a linha começa

export function LinhaAtomo({ largura = 360, atraso = 1.9 }: { largura?: number; atraso?: number }) {
  const reduzir = useReducedMotion();
  // Id único por linha: computador e celular têm cada um a sua, e a do computador fica oculta no celular
  // (um degradê dentro de um elemento oculto não pinta quem o referencia)
  const gradienteId = `oxi-linha-${useId().replace(/:/g, "")}`;
  const linha = (d: string) => (
    <motion.path
      d={d}
      fill="none"
      stroke={`url(#${gradienteId})`}
      strokeWidth="2"
      strokeLinecap="round"
      initial={reduzir ? false : { pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ delay: atraso + 0.7, duration: 0.9, ease: "easeOut" }}
    />
  );
  return (
    <svg width={largura} height={largura / 6} viewBox="0 0 360 60" aria-hidden="true">
      <defs>
        <linearGradient id={gradienteId} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="360" y2="0">
          <stop offset="0%" style={{ stopColor: "var(--accent)", stopOpacity: 0 }} />
          <stop offset="30%" style={{ stopColor: "var(--accent)", stopOpacity: 0.8 }} />
          <stop offset="70%" style={{ stopColor: "var(--accent)", stopOpacity: 0.8 }} />
          <stop offset="100%" style={{ stopColor: "var(--accent)", stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      {/* Cada metade da linha é desenhada de dentro (do átomo) para fora */}
      {linha(`M ${CX - INICIO_LINHA} ${CY} H 0`)}
      {linha(`M ${CX + INICIO_LINHA} ${CY} H 360`)}

      {CAMADAS_ATOMO.map((c, i) => (
        // A órbita gira junto com os elétrons: o círculo inteiro no grupo mantém o centro de rotação no núcleo
        <motion.g
          key={c.raio}
          style={{ transformOrigin: `${CX}px ${CY}px` }}
          animate={reduzir ? undefined : { rotate: 360 * c.sentido }}
          transition={{ duration: c.volta, ease: "linear", repeat: Infinity }}
        >
          <motion.circle
            cx={CX}
            cy={CY}
            r={c.raio}
            fill="none"
            style={{ stroke: "var(--accent)" }}
            strokeOpacity="0.6"
            // Em tamanhos menores (celular) a órbita engrossa um pouco para não sumir; em 360 fica 1.3
            strokeWidth={1.3 * Math.max(1, 300 / largura)}
            initial={reduzir ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: atraso + 0.15 + i * 0.15, duration: 0.6, ease: "easeInOut" }}
          />
          {Array.from({ length: c.eletrons }, (_, k) => {
            const angulo = (2 * Math.PI * k) / c.eletrons - Math.PI / 2;
            return (
              <motion.circle
                key={k}
                cx={CX + c.raio * Math.cos(angulo)}
                cy={CY + c.raio * Math.sin(angulo)}
                r={RAIO_ELETRON}
                style={{ fill: "var(--logo-texto)" }}
                initial={reduzir ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: atraso + 0.45 + i * 0.15 + k * 0.05, duration: 0.25 }}
              />
            );
          })}
        </motion.g>
      ))}

      {/* Núcleo: surge primeiro, crescendo do centro */}
      <motion.circle
        cx={CX}
        cy={CY}
        r={NUCLEO}
        style={{ fill: "var(--accent)", transformOrigin: `${CX}px ${CY}px` }}
        initial={reduzir ? false : { scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: atraso, type: "spring", stiffness: 380, damping: 14 }}
      />
    </svg>
  );
}
