import Link from "next/link";
import { notFound } from "next/navigation";
import { MARCA } from "@/lib/brand";
import { PERIODOS, painelFinanzas, type Periodo } from "@/lib/db/finanzas";
import { Resumen } from "@/components/admin/finanzas/Resumen";
import { GraficoMensual } from "@/components/admin/finanzas/GraficoMensual";
import { Desglose } from "@/components/admin/finanzas/Desglose";
import { ListaVencimientos } from "@/components/admin/finanzas/ListaVencimientos";
import { ListaPagos } from "@/components/admin/finanzas/ListaPagos";
import { Indicadores } from "@/components/admin/finanzas/Indicadores";
import { Atencion } from "@/components/admin/finanzas/Atencion";
import { Seccion } from "@/components/admin/finanzas/Seccion";
import { PLAZO } from "@/components/admin/finanzas/formato";

export const metadata = { title: "Finanzas" };

const ANTERIOR: Record<Periodo, string> = { mes: "mes anterior", "3m": "trimestre anterior", "12m": "año anterior" };

export default async function FinanzasPage({ searchParams }: { searchParams: Promise<{ periodo?: string }> }) {
  if (!MARCA.recursos.controleDeAcesso) notFound();
  const { periodo: pedido } = await searchParams;
  const periodo: Periodo = PERIODOS.some((p) => p.id === pedido) ? (pedido as Periodo) : "mes";
  const agora = new Date();
  const painel = await painelFinanzas(periodo, agora);
  const temReais = painel.meses.some((m) => m.valor.BRL > 0);
  const nomePeriodo = PERIODOS.find((p) => p.id === periodo)?.label.toLowerCase() ?? "";

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-4 md:gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold md:text-2xl" style={{ color: "var(--text-primary)" }}>Finanzas</h1>
          <p className="mt-0.5 text-sm" style={{ color: "var(--text-muted)" }}>Valores brutos, antes de la comisión de Mercado Pago.</p>
        </div>
        <nav className="flex gap-1 rounded-full p-1" style={{ backgroundColor: "var(--bg-surface)", border: "1px solid var(--border)" }} aria-label="Período">
          {PERIODOS.map((p) => {
            const ativo = p.id === periodo;
            return (
              <Link
                key={p.id}
                href={p.id === "mes" ? "/admin/finanzas" : `/admin/finanzas?periodo=${p.id}`}
                aria-current={ativo ? "page" : undefined}
                className="rounded-full px-3 py-1.5 text-xs font-semibold transition-colors"
                style={{ color: ativo ? "white" : "var(--text-secondary)", backgroundColor: ativo ? "var(--accent)" : "transparent" }}
              >
                {p.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <Resumen painel={painel} rotuloAnterior={ANTERIOR[periodo]} />

      <Atencion revisar={painel.revisar} pendientes={painel.pendientes} />

      <Seccion titulo="Vencimientos" detalle="Quién vence pronto y si se renueva solo. El sobre abre un correo listo para recordarle">
        <ListaVencimientos proximos={painel.vencimientos} vencidos={painel.vencidos} agora={agora.getTime()} />
      </Seccion>

      <Seccion titulo="Ingresos por mes" detalle="Últimos 12 meses, para ver la tendencia y las épocas de inscripción">
        <GraficoMensual meses={painel.meses} moeda="ARS" />
        {temReais && <GraficoMensual meses={painel.meses} moeda="BRL" />}
      </Seccion>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
        <Seccion titulo="Por plan" detalle={`Qué duración se vende más (${nomePeriodo})`}>
          <Desglose linhas={painel.porPlazo} rotulo={(id) => PLAZO[id] ?? id} vacio="Sin ventas en este período." />
        </Seccion>
        <Seccion titulo="Por materia" detalle="Un pago de varias materias se reparte entre ellas">
          <Desglose linhas={painel.porMateria} vacio="Sin ventas en este período." limite={5} rotuloMais="materias" />
        </Seccion>
      </div>

      <Seccion titulo="Bajas y conversión" detalle={`En el período (${nomePeriodo})`}>
        <Indicadores painel={painel} />
      </Seccion>

      <Seccion titulo="Últimos pagos" acao={<Link href="/admin/finanzas/pagos" className="text-sm font-semibold" style={{ color: "var(--accent)" }}>Ver todos →</Link>}>
        <ListaPagos pagos={painel.ultimos} vacio="Todavía no hay pagos aprobados." />
      </Seccion>
    </div>
  );
}
