import { ChevronDown } from "lucide-react";
import type { Linha } from "@/lib/db/finanzas";
import { Vacio } from "./Seccion";
import { dinero } from "./formato";

type Props = { linhas: Linha[]; rotulo?: (nome: string) => string; vacio: string; limite?: number; rotuloMais?: string };

// Lista com barra proporcional: quanto cada plano ou matéria trouxe no período. Com `limite`, as primeiras ficam à
// vista e o resto abre em «Ver todas» (sem JavaScript: <details>)
export function Desglose({ linhas, rotulo, vacio, limite, rotuloMais = "" }: Props) {
  const total = linhas.reduce((a, l) => a + l.valor.ARS, 0);
  const temReais = linhas.some((l) => l.valor.BRL > 0);
  if (linhas.every((l) => l.cantidad === 0)) return <Vacio>{vacio}</Vacio>;
  const visiveis = limite ? linhas.slice(0, limite) : linhas;
  const resto = limite ? linhas.slice(limite) : [];

  const item = (l: Linha) => {
        const parte = total > 0 ? Math.round((l.valor.ARS / total) * 100) : 0;
        return (
          <li key={l.nome} className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="min-w-0 truncate" style={{ color: "var(--text-primary)" }}>{rotulo ? rotulo(l.nome) : l.nome}</span>
              <span className="shrink-0 tabular-nums font-semibold" style={{ color: "var(--text-primary)" }}>
                {dinero(l.valor.ARS, "ARS")}
                {temReais && <span className="ml-1.5 text-xs font-normal" style={{ color: "var(--text-secondary)" }}>+ {dinero(l.valor.BRL, "BRL")}</span>}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full" style={{ backgroundColor: "var(--bg-elevated)" }}>
                <div className="h-full rounded-full" style={{ width: `${parte}%`, backgroundColor: "var(--accent)" }} />
              </div>
              <span className="w-24 shrink-0 text-right text-[11px] tabular-nums" style={{ color: "var(--text-muted)" }}>
                {parte}% · {l.cantidad} {l.cantidad === 1 ? "venta" : "ventas"}
              </span>
            </div>
          </li>
        );
  };

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-3">{visiveis.map(item)}</ul>
      {resto.length > 0 && (
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center gap-1 text-sm font-semibold [&::-webkit-details-marker]:hidden" style={{ color: "var(--accent)" }}>
            <span className="group-open:hidden">Ver todas las {rotuloMais} ({linhas.length})</span>
            <span className="hidden group-open:inline">Ver menos</span>
            <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <ul className="mt-3 flex flex-col gap-3">{resto.map(item)}</ul>
        </details>
      )}
    </div>
  );
}
