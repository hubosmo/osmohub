import Link from "next/link";
import { AlertTriangle, CalendarClock, Users, Wallet, type LucideIcon } from "lucide-react";
import { painelFinanzas } from "@/lib/db/finanzas";
import { dinero } from "@/components/admin/finanzas/formato";

const DIA = 86_400_000;

function Cartao({ href, icone: Icone, rotulo, valor, detalle, alerta }: { href: string; icone: LucideIcon; rotulo: string; valor: string; detalle: string; alerta?: boolean }) {
  const cor = alerta ? "var(--warning)" : "var(--accent)";
  return (
    <Link
      href={href}
      className="flex min-w-0 flex-col gap-1.5 rounded-xl p-4 transition-shadow hover:shadow-md"
      style={{ backgroundColor: "var(--bg-surface)", border: `1px solid ${alerta ? "var(--warning)" : "var(--border)"}` }}
    >
      <span className="flex items-center gap-1.5 text-xs font-medium" style={{ color: "var(--text-muted)" }}>
        <Icone className="h-4 w-4 shrink-0" style={{ color: cor }} aria-hidden="true" /> {rotulo}
      </span>
      <span className="truncate text-xl font-bold tabular-nums md:text-2xl" style={{ color: "var(--text-primary)" }}>{valor}</span>
      <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>{detalle}</span>
    </Link>
  );
}

// "Como está o negócio hoje": os quatro números que pedem atenção, cada um levando à página onde se resolve
export async function DashboardNegocio() {
  const agora = new Date();
  const painel = await painelFinanzas("mes", agora);
  const semana = painel.vencimientos.filter((v) => v.venceEm.getTime() - agora.getTime() <= 7 * DIA);
  const devemRenovar = semana.filter((v) => !v.renuevaSolo && !v.manual).length;
  const { ARS, BRL } = painel.moedas;

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Cartao href="/admin/accesos" icone={Users} rotulo="Alumnos activos" valor={String(painel.alumnos.activos)} detalle={`${painel.alumnos.nuevos} nuevos este mes`} />
      <Cartao
        href="/admin/finanzas"
        icone={Wallet}
        rotulo="Ingresos del mes"
        valor={dinero(ARS.ingresos, "ARS")}
        detalle={BRL.ingresos > 0 ? `+ ${dinero(BRL.ingresos, "BRL")}` : `${ARS.pagos} ${ARS.pagos === 1 ? "pago" : "pagos"}`}
      />
      <Cartao
        href="/admin/finanzas"
        icone={CalendarClock}
        rotulo="Vencen esta semana"
        valor={String(semana.length)}
        detalle={semana.length ? `${devemRenovar} deben renovar` : "Nadie vence en 7 días"}
        alerta={devemRenovar > 0}
      />
      <Cartao
        href="/admin/finanzas"
        icone={AlertTriangle}
        rotulo="Pagos a revisar"
        valor={String(painel.revisar.length)}
        detalle={painel.pendientes.total ? `${painel.pendientes.total} sin terminar esta semana` : painel.revisar.length ? "Monto o moneda distintos" : "Todo en orden"}
        alerta={painel.revisar.length > 0}
      />
    </div>
  );
}
