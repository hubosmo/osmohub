import type { CSSProperties, ReactNode } from "react";
import { BookOpen, type LucideIcon } from "lucide-react";
import { MARCA } from "@/lib/brand";
import { fonteCapa } from "./fonte-capa";

type Props = {
  // As duas formas do selo, como nas capas: ["muy", "pronto"], ["sin", "resultados"]
  selo: [string, string];
  texto: ReactNode;
  icone?: LucideIcon;
  // Cor da área ou UP; sem ela, a cor de destaque da página
  cor?: string;
  // Saída para o aluno não ficar num beco (link ou botão com CLASSE_ACAO_VAZIO)
  acao?: ReactNode;
  // Versão menor, para dentro de uma seção
  compacto?: boolean;
};

export const CLASSE_ACAO_VAZIO =
  "btn-capa inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent)] no-underline transition-colors hover:bg-[var(--accent)] hover:text-white";

// Bolhas atrás do ícone: posição (%), tamanho (px) e atraso (s)
const BOLHAS = [[14, 58, 14, 0], [28, 22, 9, 1.4], [68, 16, 11, 0.7], [82, 52, 18, 2.1], [72, 78, 8, 1], [20, 84, 7, 2.6]];

// Tela ou seção ainda sem conteúdo (ou busca sem resultado), com a identidade das capas
export function EstadoVazio({ selo, texto, icone: Icone = BookOpen, cor = "var(--accent)", acao, compacto = false }: Props) {
  return (
    <div className={`entra flex flex-col items-center text-center ${compacto ? "gap-3 py-6" : "gap-4 py-12"}`}>
      <div aria-hidden="true" className={`relative ${compacto ? "h-20 w-32" : "h-28 w-44"}`}>
        {BOLHAS.map(([x, y, lado, atraso]) => (
          <span
            key={`${x}-${y}`}
            className="bolha-vazio absolute rounded-full border"
            style={{
              left: `${x}%`, top: `${y}%`, width: lado, height: lado, animationDelay: `${atraso}s`,
              borderColor: cor, backgroundColor: `color-mix(in srgb, ${cor} 18%, transparent)`,
            }}
          />
        ))}
        <span
          className={`absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full ${compacto ? "h-14 w-14" : "h-20 w-20"}`}
          style={{ backgroundColor: `color-mix(in srgb, ${cor} 14%, var(--bg-surface))`, border: `1px solid color-mix(in srgb, ${cor} 45%, transparent)` }}
        >
          <Icone className={compacto ? "h-6 w-6" : "h-8 w-8"} style={{ color: cor }} />
        </span>
      </div>

      {/* A cor do selo de baixo segue a da área, quando ela é diferente da página */}
      <p
        className={`titulo-capa titulo-capa-selo ${MARCA.recursos.tituloCapa ? fonteCapa.className : "font-bold"}`}
        style={{ "--accent": cor === "var(--accent)" ? undefined : cor } as CSSProperties}
      >
        <span className="titulo-capa-cima"><span className="texto-reflexo">{selo[0]}</span></span>{" "}
        <span className="titulo-capa-baixo"><span className="texto-reflexo">{selo[1]}</span></span>
      </p>

      <p className="max-w-sm text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>{texto}</p>
      {acao}
    </div>
  );
}
