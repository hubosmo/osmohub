import { CalendarX2, CreditCard, KeyRound, UserPlus, XCircle, type LucideIcon } from "lucide-react";
import type { Evento, TipoEvento } from "@/lib/db/dashboard-negocio";
import { hace } from "@/lib/tempo-relativo";
import { dinero } from "@/components/admin/finanzas/formato";

const TIPO: Record<TipoEvento, { icone: LucideIcon; cor: string }> = {
  pago: { icone: CreditCard, cor: "var(--success)" },
  cuenta: { icone: UserPlus, cor: "var(--accent)" },
  acceso: { icone: KeyRound, cor: "var(--text-secondary)" },
  cancelado: { icone: XCircle, cor: "var(--error)" },
  vencido: { icone: CalendarX2, cor: "var(--warning)" },
};

// Linha do tempo do que aconteceu por último: pagamentos, contas novas, acessos manuais, cancelamentos e vencimentos
export function ActividadReciente({ eventos, agora }: { eventos: Evento[]; agora: number }) {
  if (eventos.length === 0) {
    return <p className="rounded-lg px-3 py-6 text-center text-sm" style={{ color: "var(--text-muted)", border: "1px dashed var(--border)" }}>Todavía no hay actividad.</p>;
  }
  return (
    <ul className="flex flex-col">
      {eventos.map((e, i) => {
        const { icone: Icone, cor } = TIPO[e.tipo];
        return (
          <li key={`${e.tipo}-${e.email}-${e.fecha.getTime()}-${i}`} className="flex items-start gap-3 py-2.5" style={{ borderTop: i ? "1px solid var(--border)" : undefined }}>
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full" style={{ color: cor, backgroundColor: `color-mix(in srgb, ${cor} 14%, transparent)` }}>
              <Icone className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm" style={{ color: "var(--text-primary)" }}>
                <span className="font-medium">{e.nome}</span>
              </p>
              <p className="truncate text-xs" style={{ color: "var(--text-muted)" }}>{e.detalle}</p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-0.5">
              {e.valor && <span className="text-sm font-semibold tabular-nums" style={{ color: "var(--text-primary)" }}>{dinero(e.valor.valor, e.valor.moeda)}</span>}
              <span className="whitespace-nowrap text-[11px]" style={{ color: "var(--text-muted)" }}>{hace(e.fecha.toISOString(), agora)}</span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
