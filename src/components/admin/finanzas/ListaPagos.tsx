import type { PagoResumo } from "@/lib/db/finanzas";
import { Etiqueta, Vacio } from "./Seccion";
import { PLAZO, dinero, fecha } from "./formato";

export const STATUS: Record<string, { rotulo: string; cor: string }> = {
  aprobado: { rotulo: "Aprobado", cor: "var(--success)" },
  pendiente: { rotulo: "Pendiente", cor: "var(--warning)" },
  revisar: { rotulo: "Revisar", cor: "var(--error)" },
  reembolsado: { rotulo: "Reembolsado", cor: "var(--text-muted)" },
  contracargo: { rotulo: "Contracargo", cor: "var(--error)" },
  rechazado: { rotulo: "Rechazado", cor: "var(--text-muted)" },
  cancelado: { rotulo: "Cancelado", cor: "var(--text-muted)" },
};

// Cartões empilhados (cabem no celular): aluno, matérias e plano à esquerda; valor e situação à direita
export function ListaPagos({ pagos, vacio }: { pagos: PagoResumo[]; vacio: string }) {
  if (pagos.length === 0) return <Vacio>{vacio}</Vacio>;
  return (
    <ul className="flex flex-col gap-2">
      {pagos.map((p) => {
        const status = STATUS[p.status] ?? { rotulo: p.status, cor: "var(--text-muted)" };
        return (
          <li key={p.id} className="flex items-center gap-3 rounded-lg px-3 py-2.5" style={{ border: "1px solid var(--border)" }}>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium" style={{ color: "var(--text-primary)" }}>{p.nome}</p>
              <p className="truncate text-xs" style={{ color: "var(--text-muted)" }}>{PLAZO[p.plazo] ?? p.plazo} · {p.materias.join(", ")}</p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              <span className="text-sm font-semibold tabular-nums" style={{ color: "var(--text-primary)" }}>{dinero(p.valor, p.moeda)}</span>
              <span className="flex items-center gap-1.5">
                <span className="text-[11px] tabular-nums" style={{ color: "var(--text-muted)" }}>{fecha(p.fecha)}</span>
                <Etiqueta cor={status.cor}>{status.rotulo}</Etiqueta>
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
