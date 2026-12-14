import { createElement } from "react";
import type { Icon } from "@phosphor-icons/react";

// A esfera de um recurso no átomo, no desenho das bolhas de matéria (BolhasDeMateria). A escolhida fica branca com o
// ícone na cor de destaque, e um reflexo atravessa ela. O tamanho vem de fora, em `className`.
export function EsferaDoRecurso({ icone, destacada, className = "" }: { icone: Icon; destacada: boolean; className?: string }) {
  return (
    <span
      className={`relative flex items-center justify-center rounded-full border-2 ${destacada ? "" : "text-white"} ${className}`}
      style={
        destacada
          ? {
              color: "var(--accent)",
              borderColor: "white",
              background: "linear-gradient(to top right, color-mix(in srgb, var(--accent) 16%, white), white 55%)",
              boxShadow: "0 0 0 4px color-mix(in srgb, white 30%, transparent), 0 0 30px white, 0 0 52px var(--accent)",
            }
          : {
              borderColor: "rgba(255,255,255,0.55)",
              background: "linear-gradient(to top right, color-mix(in srgb, var(--accent) 45%, black), var(--accent) 65%, color-mix(in srgb, var(--accent) 75%, white))",
              boxShadow: "0 0 16px color-mix(in srgb, var(--accent) 55%, transparent), 0 8px 18px rgba(0,0,0,0.35)",
            }
      }
    >
      <span className="absolute left-[18%] top-[13%] h-[11%] w-[22%] -rotate-45 rounded-full" style={{ backgroundColor: "rgba(255,255,255,0.55)" }} />
      {/* O reflexo passa por trás do ícone, para ele continuar nítido */}
      {destacada && (
        <span aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-full">
          <span className="atomo-reflexo absolute inset-0 -translate-x-full" />
        </span>
      )}
      {/* createElement: o ícone é escolhido entre componentes já existentes, não criado no render */}
      {createElement(icone, { className: "relative h-[52%] w-[52%]", weight: "duotone", "aria-hidden": true })}
    </span>
  );
}
