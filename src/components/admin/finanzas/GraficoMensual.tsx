import type { Moeda, PainelFinanzas } from "@/lib/db/finanzas";
import { dinero, dineroCorto, mesCorto } from "./formato";

// Receita dos últimos 12 meses em barras (CSS puro). O mês atual em destaque; o valor de cada mês aparece ao passar
// o dedo ou o mouse (title) e o maior fica escrito sobre a barra
export function GraficoMensual({ meses, moeda }: { meses: PainelFinanzas["meses"]; moeda: Moeda }) {
  const valores = meses.map((m) => m.valor[moeda]);
  const maior = Math.max(...valores, 1);
  const total = valores.reduce((a, b) => a + b, 0);
  const media = Math.round(total / meses.length);

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs" style={{ color: "var(--text-muted)" }}>
        Total 12 meses: <strong className="tabular-nums" style={{ color: "var(--text-primary)" }}>{dinero(total, moeda)}</strong> · Promedio: <span className="tabular-nums">{dinero(media, moeda)}</span>
      </p>
      <div className="flex h-40 items-end gap-1 md:gap-2" role="img" aria-label={`Ingresos por mes en ${moeda}`}>
        {meses.map((m, i) => {
          const valor = m.valor[moeda];
          const atual = i === meses.length - 1;
          return (
            <div key={m.mes} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1" title={`${mesCorto(m.mes)}: ${dinero(valor, moeda)}`}>
              {valor === maior && valor > 0 && (
                <span className="whitespace-nowrap text-[10px] font-semibold tabular-nums" style={{ color: "var(--text-secondary)" }}>{dineroCorto(valor, moeda)}</span>
              )}
              <div
                className="w-full rounded-t-md"
                style={{
                  height: `${Math.max((valor / maior) * 100, valor > 0 ? 4 : 1.5)}%`,
                  backgroundColor: valor > 0 ? (atual ? "var(--accent)" : "color-mix(in srgb, var(--accent) 45%, transparent)") : "var(--border)",
                }}
              />
            </div>
          );
        })}
      </div>
      <div className="flex gap-1 md:gap-2">
        {meses.map((m, i) => (
          <span key={m.mes} className="min-w-0 flex-1 truncate text-center text-[10px] capitalize" style={{ color: i === meses.length - 1 ? "var(--accent)" : "var(--text-muted)" }}>
            {mesCorto(m.mes)}
          </span>
        ))}
      </div>
    </div>
  );
}
