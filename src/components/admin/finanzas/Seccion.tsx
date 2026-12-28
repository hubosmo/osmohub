import type { ReactNode } from "react";

export const CARTAO = { backgroundColor: "var(--bg-surface)", border: "1px solid var(--border)" } as const;

// Bloco da página Finanzas: título, explicação curta do que responde e o conteúdo
export function Seccion({ titulo, detalle, acao, children }: { titulo: string; detalle?: string; acao?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-3 rounded-xl p-4 md:p-5" style={CARTAO}>
      <header className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>{titulo}</h2>
          {detalle && <p className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>{detalle}</p>}
        </div>
        {acao}
      </header>
      {children}
    </section>
  );
}

// Selo pequeno de situação (renova sozinho, em revisão…)
export function Etiqueta({ cor, children }: { cor: string; children: ReactNode }) {
  return (
    <span className="whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ color: cor, backgroundColor: `color-mix(in srgb, ${cor} 14%, transparent)` }}>
      {children}
    </span>
  );
}

export function Vacio({ children }: { children: ReactNode }) {
  return <p className="rounded-lg px-3 py-4 text-center text-sm" style={{ color: "var(--text-muted)", border: "1px dashed var(--border)" }}>{children}</p>;
}
