import { useId, type RefObject } from "react";
import { NIVEIS, TEMPO_INICIAL, anelDoNivel, caminhoDoAnel } from "./atomo-geometria";

// Os anéis dos dois níveis: um fio apagado e, por cima, a mesma luz do contorno dos cards (destaque, lilás, azul gelo
// e brilho) correndo por ele. A parte de cima é mais apagada, para dar profundidade.

const FUNDO = NIVEIS[NIVEIS.length - 1].a;
// Um quarto da volta dos elétrons do nível de fora (VOLTA_MS)
const VOLTA_S = 9;
const CAUDA = 22; // comprimento, em % da órbita

// Do rabo à ponta: todos terminam no mesmo lugar, um sobre o outro
const LUZ = [
  { tamanho: CAUDA, cor: "var(--accent)", largura: 0.8 },
  { tamanho: 14, cor: "var(--luz-lilas)", largura: 0.75 },
  { tamanho: 8, cor: "var(--luz-gelo)", largura: 0.7 },
  { tamanho: 2.5, cor: "var(--luz-brilho)", largura: 1 },
];

// Desenhados em duas camadas, para darem a volta no núcleo: cada anel é cortado pelo próprio eixo maior (assim o
// arco atravessa a esfera sem emenda), com um lado por trás dele e o outro pela frente. Na frente o fio é mais
// claro e grosso, senão some sobre a esfera da mesma cor.
// `grupos` recebe os grupos que o átomo inclina e redesenha a cada quadro (os de trás e depois os da frente)
export function OrbitasDoAtomo({ metade, grupos }: { metade: "atras" | "frente"; grupos: RefObject<(SVGGElement | null)[]> }) {
  const id = useId();
  const frente = metade === "frente";
  const primeiro = frente ? NIVEIS.length : 0;

  return (
    <svg viewBox="-50 -50 100 100" className={`pointer-events-none absolute inset-0 h-full w-full overflow-visible ${frente ? "z-[11]" : "z-[1]"}`} aria-hidden="true">
      {/* Mesma profundidade das bolhas: apagado no alto (fundo), vivo embaixo (frente) */}
      <linearGradient id={`${id}-fundo`} gradientUnits="userSpaceOnUse" x1="0" y1={-FUNDO} x2="0" y2={FUNDO}>
        <stop offset="0" stopColor="white" stopOpacity="0.35" />
        <stop offset="1" stopColor="white" />
      </linearGradient>
      <mask id={`${id}-profundidade`} maskUnits="userSpaceOnUse" x="-50" y="-50" width="100" height="100">
        <rect x="-50" y="-50" width="100" height="100" fill={`url(#${id}-fundo)`} />
      </mask>

      <clipPath id={`${id}-metade`}>
        <rect x="-60" y={frente ? 0 : -60} width="120" height="60" />
      </clipPath>

      <g mask={`url(#${id}-profundidade)`}>
        {NIVEIS.map(({ a }, nivel) => {
          const { inclinacao, b } = anelDoNivel(nivel, TEMPO_INICIAL);
          const caminho = caminhoDoAnel(a, b);
          return (
            <g key={a} ref={(el) => { grupos.current[primeiro + nivel] = el; }} transform={`rotate(${inclinacao.toFixed(2)})`}>
              <g clipPath={`url(#${id}-metade)`} fill="none" strokeLinecap="round" style={{ filter: "drop-shadow(0 0 1.4px var(--accent))" }}>
                <path d={caminho} strokeWidth="2.4" style={{ stroke: "color-mix(in srgb, var(--accent) 12%, transparent)" }} />
                <path d={caminho} strokeWidth={frente ? 0.55 : 0.35} style={{ stroke: frente ? "color-mix(in srgb, var(--accent) 55%, white)" : "color-mix(in srgb, var(--accent) 60%, transparent)" }} />
                {LUZ.map(({ tamanho, cor, largura }) => (
                  <path
                    key={tamanho}
                    d={caminho}
                    pathLength={100}
                    strokeWidth={largura}
                    strokeDasharray={`${tamanho} ${50 - tamanho}`}
                    strokeDashoffset={tamanho - CAUDA}
                    className="atomo-luz"
                    style={{ stroke: cor, opacity: 0.75, animationDuration: `${VOLTA_S}s`, animationDelay: `${-(nivel * 2.2 + ((CAUDA - tamanho) / 100) * VOLTA_S)}s` }}
                  />
                ))}
              </g>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
