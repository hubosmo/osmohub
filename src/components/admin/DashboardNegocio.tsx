import Link from "next/link";
import { AlertTriangle, CalendarClock, ExternalLink, KeyRound, Receipt, Users, Wallet, type LucideIcon } from "lucide-react";
import { resumoDoNegocio } from "@/lib/db/dashboard-negocio";
import { dinero } from "@/components/admin/finanzas/formato";
import { Seccion } from "@/components/admin/finanzas/Seccion";
import { ActividadReciente } from "./ActividadReciente";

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

function Atalho({ href, icone: Icone, children, externo }: { href: string; icone: LucideIcon; children: React.ReactNode; externo?: boolean }) {
  return (
    <Link
      href={href}
      target={externo ? "_blank" : undefined}
      className="btn-capa flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium"
      style={{ border: "1px solid var(--border)", color: "var(--text-secondary)" }}
    >
      <Icone className="h-4 w-4 shrink-0" aria-hidden="true" /> {children}
    </Link>
  );
}

// "Como está o negócio hoje": os números que pedem atenção (cada um leva à página onde se resolve), a atividade
// recente e as contas sem plano
export async function DashboardNegocio() {
  const agora = new Date();
  const r = await resumoDoNegocio(agora);
  const ars = r.ingresos.find((i) => i.moeda === "ARS");
  const brl = r.ingresos.find((i) => i.moeda === "BRL");
  const pagos = r.ingresos.reduce((a, i) => a + i.pagos, 0);
  const comPlano = r.cuentas.total - r.cuentas.sinPlan;
  const parte = r.cuentas.total ? Math.round((comPlano / r.cuentas.total) * 100) : 0;

  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Cartao href="/admin/accesos?filtro=activos" icone={Users} rotulo="Alumnos activos" valor={String(r.activos)} detalle={`${r.nuevos} ${r.nuevos === 1 ? "nuevo" : "nuevos"} este mes`} />
        <Cartao
          href="/admin/finanzas"
          icone={Wallet}
          rotulo="Ingresos del mes"
          valor={dinero(ars?.valor ?? 0, "ARS")}
          detalle={brl ? `+ ${dinero(brl.valor, "BRL")}` : `${pagos} ${pagos === 1 ? "pago" : "pagos"}`}
        />
        <Cartao
          href="/admin/accesos?filtro=vencen"
          icone={CalendarClock}
          rotulo="Vencen esta semana"
          valor={String(r.semana.total)}
          detalle={r.semana.total ? `${r.semana.debenRenovar} deben renovar` : "Nadie vence en 7 días"}
          alerta={r.semana.debenRenovar > 0}
        />
        <Cartao
          href={r.revisar ? "/admin/finanzas/pagos?estado=revisar" : "/admin/finanzas/pagos?estado=pendiente&periodo=mes"}
          icone={AlertTriangle}
          rotulo="Pagos a revisar"
          valor={String(r.revisar)}
          detalle={r.pendientes ? `${r.pendientes} sin terminar esta semana` : r.revisar ? "Monto o moneda distintos" : "Todo en orden"}
          alerta={r.revisar > 0}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:gap-5 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <Seccion titulo="Actividad reciente" acao={<Link href="/admin/finanzas/pagos" className="text-sm font-semibold" style={{ color: "var(--accent)" }}>Ver pagos →</Link>}>
            <ActividadReciente eventos={r.actividad} agora={agora.getTime()} />
          </Seccion>
        </div>

        <div className="flex min-w-0 flex-col gap-4 md:gap-5">
          <Seccion titulo="Cuentas" detalle="Alumnos registrados y cuántos tienen un plan activo">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-2xl font-bold tabular-nums" style={{ color: "var(--text-primary)" }}>{r.cuentas.total}</span>
              <span className="text-xs" style={{ color: "var(--text-muted)" }}>{r.cuentas.nuevasMes} {r.cuentas.nuevasMes === 1 ? "nueva" : "nuevas"} este mes</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full" style={{ backgroundColor: "var(--bg-elevated)" }} role="img" aria-label={`${parte}% con plan activo`}>
              <div className="h-full rounded-full" style={{ width: `${parte}%`, backgroundColor: "var(--accent)" }} />
            </div>
            <div className="flex justify-between gap-2 text-xs">
              <span style={{ color: "var(--text-secondary)" }}><strong className="tabular-nums" style={{ color: "var(--text-primary)" }}>{comPlano}</strong> con plan ({parte}%)</span>
              <span style={{ color: "var(--text-secondary)" }}><strong className="tabular-nums" style={{ color: "var(--text-primary)" }}>{r.cuentas.sinPlan}</strong> sin plan</span>
            </div>
            <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>«Sin plan»: se registraron y no compraron, o dejaron vencer su acceso.</p>
          </Seccion>

          <Seccion titulo="Accesos rápidos">
            <div className="flex flex-col gap-2">
              <Atalho href="/admin/accesos" icone={KeyRound}>Dar o cambiar un acceso</Atalho>
              <Atalho href="/admin/finanzas/pagos" icone={Receipt}>Todos los pagos y CSV</Atalho>
              <Atalho href="/dashboard" icone={ExternalLink} externo>Ver la plataforma</Atalho>
            </div>
          </Seccion>
        </div>
      </div>
    </div>
  );
}
