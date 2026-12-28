import type { PainelFinanzas } from "@/lib/db/finanzas";
import { dinero } from "./formato";

function Numero({ valor, rotulo, detalle, cor = "var(--text-primary)" }: { valor: string; rotulo: string; detalle?: string; cor?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5 rounded-lg p-3" style={{ backgroundColor: "var(--bg-elevated)" }}>
      <span className="text-xl font-bold tabular-nums" style={{ color: cor }}>{valor}</span>
      <span className="text-xs font-medium" style={{ color: "var(--text-secondary)" }}>{rotulo}</span>
      {detalle && <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>{detalle}</span>}
    </div>
  );
}

// Bajas do período e conversão da prova gratuita em compra
export function Indicadores({ painel }: { painel: PainelFinanzas }) {
  const { bajas, prueba, moedas, vencidos } = painel;
  const conversao = prueba.iniciadas > 0 ? Math.round((prueba.compraron / prueba.iniciadas) * 100) : null;
  const devolvido = moedas.ARS.devuelto + moedas.BRL.devuelto;

  return (
    <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
      <Numero valor={String(bajas.suscripciones)} rotulo="Débitos cancelados" detalle="Dejan de cobrarse; el acceso sigue hasta lo pagado" cor={bajas.suscripciones ? "var(--error)" : undefined} />
      <Numero valor={String(vencidos.total)} rotulo="Vencieron sin renovar" detalle="Alumnos que perdieron todo acceso" cor={vencidos.total ? "var(--warning)" : undefined} />
      <Numero
        valor={conversao === null ? "—" : `${conversao}%`}
        rotulo="Prueba gratis → compra"
        detalle={`${prueba.compraron} de ${prueba.iniciadas} que probaron`}
        cor={conversao ? "var(--success)" : undefined}
      />
      <Numero
        valor={devolvido ? dinero(moedas.ARS.devuelto, "ARS") : "$0"}
        rotulo="Reembolsos y contracargos"
        detalle={moedas.BRL.devuelto ? `+ ${dinero(moedas.BRL.devuelto, "BRL")}` : "No se cuentan como ingreso"}
        cor={devolvido ? "var(--error)" : undefined}
      />
    </div>
  );
}
