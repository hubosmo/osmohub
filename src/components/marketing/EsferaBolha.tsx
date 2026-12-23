import type { ComponentType } from "react";

// `apagada` e `destaque` são para bolhas que marcam o passo atual (a atual em branco, as outras escurecidas): as duas são
// opacas, para linhas e desenhos que passam por trás não aparecerem através delas
const FUNDOS = {
  normal: "linear-gradient(to top right, color-mix(in srgb, var(--accent) 45%, black), var(--accent) 65%, color-mix(in srgb, var(--accent) 75%, white))",
  apagada: "linear-gradient(to top right, color-mix(in srgb, var(--accent) 28%, var(--bg-base)), color-mix(in srgb, var(--accent) 52%, var(--bg-base)))",
  destaque: "linear-gradient(to top right, color-mix(in srgb, var(--accent) 14%, white), white)",
} as const;

// Bolha na cor de destaque com um ícone, no desenho das bolhas de matéria
export function EsferaBolha({ icone: Icone, estado = "normal" }: { icone: ComponentType<{ size?: number; "aria-hidden"?: boolean }>; estado?: keyof typeof FUNDOS }) {
  const destaque = estado === "destaque";
  return (
    <span
      className={`relative flex h-12 w-12 items-center justify-center rounded-full border-2 ${destaque ? "border-white" : "border-white/60"} ${estado === "apagada" ? "text-white/70" : destaque ? "" : "text-white"}`}
      style={{ background: FUNDOS[estado], color: destaque ? "var(--accent)" : undefined }}
    >
      <span className={`absolute left-[18%] top-[13%] h-1.5 w-2.5 -rotate-45 rounded-full ${destaque ? "bg-black/10" : "bg-white/55"}`} />
      <Icone size={22} aria-hidden={true} />
    </span>
  );
}
