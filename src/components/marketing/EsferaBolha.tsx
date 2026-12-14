import type { ComponentType } from "react";

// Bolha na cor de destaque com um ícone, no desenho das bolhas de matéria
export function EsferaBolha({ icone: Icone }: { icone: ComponentType<{ size?: number; "aria-hidden"?: boolean }> }) {
  return (
    <span className="relative flex h-12 w-12 items-center justify-center rounded-full border-2 border-white/60 text-white" style={{ background: "linear-gradient(to top right, color-mix(in srgb, var(--accent) 45%, black), var(--accent) 65%, color-mix(in srgb, var(--accent) 75%, white))" }}>
      <span className="absolute left-[18%] top-[13%] h-1.5 w-2.5 -rotate-45 rounded-full bg-white/55" />
      <Icone size={22} aria-hidden={true} />
    </span>
  );
}
