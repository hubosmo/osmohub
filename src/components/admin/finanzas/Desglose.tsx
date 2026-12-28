import type { Linha } from "@/lib/db/finanzas";
import { Vacio } from "./Seccion";
import { dinero } from "./formato";

// Lista com barra proporcional: quanto cada plano ou matéria trouxe no período
export function Desglose({ linhas, rotulo, vacio }: { linhas: Linha[]; rotulo?: (nome: string) => string; vacio: string }) {
  const total = linhas.reduce((a, l) => a + l.valor.ARS, 0);
  const temReais = linhas.some((l) => l.valor.BRL > 0);
  if (linhas.every((l) => l.cantidad === 0)) return <Vacio>{vacio}</Vacio>;

  return (
    <ul className="flex flex-col gap-3">
      {linhas.map((l) => {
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
      })}
    </ul>
  );
}
