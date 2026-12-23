import { createElement } from "react";
import { iconeDaMateria } from "@/components/student/PortadaMateria";

// A bolha de uma matéria (esfera na cor dela, com o ícone). `ativa` false fica vazia e apagada
// `media` fica entre a padrão e a pequena (ex.: popup da página pública no celular)
export function EsferaDaMateria({ nome, cor, ativa, pequena = false, media = false }: { nome: string; cor: string; ativa: boolean; pequena?: boolean; media?: boolean }) {
  return (
    <span
      className={`bolha-estoura relative flex shrink-0 items-center justify-center rounded-full border-2 transition-colors group-hover/bolha:brightness-110 ${pequena ? "h-8 w-8" : media ? "h-11 w-11" : "h-14 w-14"}`}
      style={{
        borderColor: ativa ? "rgba(255,255,255,0.7)" : "var(--border)",
        background: ativa ? `linear-gradient(to top right, color-mix(in srgb, ${cor} 55%, black), ${cor})` : "var(--bg-elevated)",
        color: ativa ? "white" : "var(--text-muted)",
      }}
    >
      <span className={`absolute left-[18%] top-[13%] -rotate-45 rounded-full ${pequena ? "h-1 w-1.5" : "h-1.5 w-3"}`} style={{ backgroundColor: "rgba(255,255,255,0.5)" }} />
      {createElement(iconeDaMateria(nome), { className: pequena ? "h-4 w-4" : media ? "h-5 w-5" : "h-7 w-7", weight: "duotone", "aria-hidden": true })}
    </span>
  );
}
