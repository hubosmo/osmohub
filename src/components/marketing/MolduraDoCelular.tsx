import type { ComponentType } from "react";

// Um celular com a captura da plataforma dentro. Sem captura, fica o lugar reservado
export function MolduraDoCelular({ captura, descricao, icone: Icone }: { captura: string | null; descricao: string; icone: ComponentType<{ size?: number; "aria-hidden"?: boolean }> }) {
  return (
    <div className="mx-auto aspect-[9/19] w-44 overflow-hidden rounded-[2.25rem] border-8 md:w-64" style={{ borderColor: "var(--bg-elevated)", backgroundColor: "var(--bg-surface)", boxShadow: "0 0 50px color-mix(in srgb, var(--accent) 30%, transparent)" }}>
      {/* key: a troca de passo refaz a entrada */}
      <div key={descricao} className="atomo-troca h-full w-full">
        {captura ? (
          // eslint-disable-next-line @next/next/no-img-element -- captura estática, com a proporção definida pela moldura
          <img src={captura} alt={`Pantalla: ${descricao}`} className="h-full w-full object-cover object-top" />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-4 text-center" style={{ color: "var(--text-muted)" }}>
            <Icone size={40} aria-hidden={true} />
            <span className="text-sm font-semibold">{descricao}</span>
            <span className="text-xs">Captura en camino</span>
          </div>
        )}
      </div>
    </div>
  );
}
