import { ChevronDown } from "lucide-react";
import type { PainelFinanzas } from "@/lib/db/finanzas";
import { ListaPagos } from "./ListaPagos";
import { Seccion } from "./Seccion";

// O que pede ação: pagamentos em revisão (valor ou moeda diferentes do pedido) em lista; os checkouts abertos e não
// pagos dos últimos 7 dias só como número, que abre a lista. Aluno que desiste do pagamento é comum e não é problema
export function Atencion({ revisar, pendientes }: Pick<PainelFinanzas, "revisar" | "pendientes">) {
  if (revisar.length === 0 && pendientes.total === 0) return null;

  return (
    <Seccion titulo="Requieren atención" detalle={revisar.length ? "Pagos aprobados con un monto o una moneda distintos a los del pedido: revisa en Mercado Pago o Asaas" : undefined}>
      {revisar.length > 0 && <ListaPagos pagos={revisar} vacio="" />}
      {pendientes.total > 0 && (
        <details className="group rounded-lg" style={{ border: "1px solid var(--border)" }}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3 py-2.5 text-sm [&::-webkit-details-marker]:hidden" style={{ color: "var(--text-secondary)" }}>
            <span>
              <strong className="tabular-nums" style={{ color: "var(--text-primary)" }}>{pendientes.total}</strong>{" "}
              {pendientes.total === 1 ? "pago sin terminar" : "pagos sin terminar"} en los últimos 7 días
            </span>
            <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="flex flex-col gap-2 px-3 pb-3">
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>Abrieron el pago y no lo completaron. Si alguno sigue interesado, puedes escribirle.</p>
            <ListaPagos pagos={pendientes.lista} vacio="" />
            {pendientes.total > pendientes.lista.length && (
              <p className="text-center text-xs" style={{ color: "var(--text-muted)" }}>Se muestran los {pendientes.lista.length} más recientes.</p>
            )}
          </div>
        </details>
      )}
    </Seccion>
  );
}
