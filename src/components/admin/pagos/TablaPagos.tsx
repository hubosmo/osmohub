import type { FilaPago } from "@/lib/db/pagos-lista";
import { STATUS } from "@/components/admin/finanzas/ListaPagos";
import { Etiqueta } from "@/components/admin/finanzas/Seccion";
import { PLAZO, dinero } from "@/components/admin/finanzas/formato";

const dataHora = new Intl.DateTimeFormat("es-AR", { timeZone: "America/Argentina/Buenos_Aires", day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" });
const situacao = (s: string) => STATUS[s] ?? { rotulo: s, cor: "var(--text-muted)" };
const plano = (p: FilaPago) => `${PLAZO[p.plazo] ?? p.plazo}${p.debito ? " · débito" : ""}`;
const PROVEDOR: Record<string, { sigla: string; nome: string }> = { mercadopago: { sigla: "MP", nome: "Mercado Pago" }, asaas: { sigla: "Asaas", nome: "Asaas" } };
const provedor = (p: FilaPago) => PROVEDOR[p.provedor] ?? { sigla: p.provedor, nome: p.provedor };

// Tabela no computador; no celular cada pagamento vira um cartão. O id no provedor fica à vista para conferir lá
export function TablaPagos({ pagos }: { pagos: FilaPago[] }) {
  return (
    <>
      <div className="hidden overflow-x-auto rounded-xl md:block" style={{ border: "1px solid var(--border)", backgroundColor: "var(--bg-surface)" }}>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="text-xs" style={{ color: "var(--text-muted)", borderBottom: "1px solid var(--border)" }}>
              <th className="px-4 py-2.5 font-medium">Fecha</th>
              <th className="px-4 py-2.5 font-medium">Alumno</th>
              <th className="px-4 py-2.5 font-medium">Materias y plan</th>
              <th className="px-4 py-2.5 text-right font-medium">Monto</th>
              <th className="px-4 py-2.5 font-medium">Estado</th>
            </tr>
          </thead>
          <tbody>
            {pagos.map((p) => {
              const st = situacao(p.status);
              return (
                <tr key={p.id} className="align-top" style={{ borderBottom: "1px solid var(--border)" }}>
                  <td className="whitespace-nowrap px-4 py-3 tabular-nums" style={{ color: "var(--text-secondary)" }}>{dataHora.format(p.fecha)}</td>
                  <td className="max-w-56 px-4 py-3">
                    <p className="truncate font-medium" style={{ color: "var(--text-primary)" }}>{p.nome}</p>
                    <p className="truncate text-xs" style={{ color: "var(--text-muted)" }}>{p.email}</p>
                  </td>
                  <td className="max-w-64 px-4 py-3">
                    <p className="truncate" style={{ color: "var(--text-primary)" }}>{p.materias.join(", ")}</p>
                    <p className="text-xs" style={{ color: "var(--text-muted)" }}>{plano(p)}</p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-semibold tabular-nums" style={{ color: "var(--text-primary)" }}>{dinero(p.valor, p.moeda)}</td>
                  <td className="px-4 py-3">
                    <Etiqueta cor={st.cor}>{st.rotulo}</Etiqueta>
                    {p.pagamentoId && <p className="mt-1 text-[11px] tabular-nums" style={{ color: "var(--text-muted)" }} title={`Número de operación en ${provedor(p).nome}`}>{provedor(p).sigla} {p.pagamentoId}</p>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ul className="flex flex-col gap-2 md:hidden">
        {pagos.map((p) => {
          const st = situacao(p.status);
          return (
            <li key={p.id} className="flex flex-col gap-1.5 rounded-xl px-4 py-3" style={{ border: "1px solid var(--border)", backgroundColor: "var(--bg-surface)" }}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium" style={{ color: "var(--text-primary)" }}>{p.nome}</p>
                  <p className="truncate text-xs" style={{ color: "var(--text-muted)" }}>{p.email}</p>
                </div>
                <span className="shrink-0 text-sm font-semibold tabular-nums" style={{ color: "var(--text-primary)" }}>{dinero(p.valor, p.moeda)}</span>
              </div>
              <p className="truncate text-xs" style={{ color: "var(--text-secondary)" }}>{plano(p)} · {p.materias.join(", ")}</p>
              <div className="flex flex-wrap items-center gap-2 text-[11px] tabular-nums" style={{ color: "var(--text-muted)" }}>
                <Etiqueta cor={st.cor}>{st.rotulo}</Etiqueta>
                <span>{dataHora.format(p.fecha)}</span>
                {p.pagamentoId && <span>{provedor(p).sigla} {p.pagamentoId}</span>}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
