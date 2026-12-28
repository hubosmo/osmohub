import { ArrowDownRight, ArrowUpRight, Repeat, Users, Wallet, Receipt, type LucideIcon } from "lucide-react";
import type { PainelFinanzas, Moeda } from "@/lib/db/finanzas";
import { CARTAO } from "./Seccion";
import { dinero, variacion } from "./formato";

function Variacion({ atual, anterior, rotulo }: { atual: number; anterior: number; rotulo: string }) {
  const v = variacion(atual, anterior);
  if (v === null) return <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>Sin datos del {rotulo}</p>;
  const sobe = v >= 0;
  const Icone = sobe ? ArrowUpRight : ArrowDownRight;
  return (
    <p className="flex items-center gap-0.5 text-[11px] font-semibold" style={{ color: sobe ? "var(--success)" : "var(--error)" }}>
      <Icone className="h-3.5 w-3.5" aria-hidden="true" /> {sobe ? "+" : ""}{v}% <span className="font-normal" style={{ color: "var(--text-muted)" }}>vs {rotulo}</span>
    </p>
  );
}

function Tarjeta({ icone: Icone, rotulo, valor, children }: { icone: LucideIcon; rotulo: string; valor: string; children?: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5 rounded-xl p-4" style={CARTAO}>
      <p className="flex items-center gap-1.5 text-xs font-medium" style={{ color: "var(--text-muted)" }}>
        <Icone className="h-4 w-4 shrink-0" style={{ color: "var(--accent)" }} aria-hidden="true" /> {rotulo}
      </p>
      <p className="truncate text-xl font-bold tabular-nums md:text-2xl" style={{ color: "var(--text-primary)" }}>{valor}</p>
      {children}
    </div>
  );
}

// Linha extra em reais, só quando houve movimento nessa moeda
const emReais = (moedas: PainelFinanzas["moedas"], campo: "ingresos" | "recurrente" | "ticket") =>
  moedas.BRL[campo] > 0 ? <p className="text-xs tabular-nums" style={{ color: "var(--text-secondary)" }}>+ {dinero(moedas.BRL[campo], "BRL")}</p> : null;

export function Resumen({ painel, rotuloAnterior }: { painel: PainelFinanzas; rotuloAnterior: string }) {
  const { moedas, alumnos } = painel;
  const ars: Moeda = "ARS";
  const suscripciones = moedas.ARS.suscripciones + moedas.BRL.suscripciones;

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Tarjeta icone={Wallet} rotulo="Ingresos" valor={dinero(moedas.ARS.ingresos, ars)}>
        {emReais(moedas, "ingresos")}
        <Variacion atual={moedas.ARS.ingresos} anterior={moedas.ARS.anterior} rotulo={rotuloAnterior} />
      </Tarjeta>
      <Tarjeta icone={Repeat} rotulo="Recurrente por mes" valor={dinero(moedas.ARS.recurrente, ars)}>
        {emReais(moedas, "recurrente")}
        <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>{suscripciones} {suscripciones === 1 ? "débito automático activo" : "débitos automáticos activos"}</p>
      </Tarjeta>
      <Tarjeta icone={Users} rotulo="Alumnos activos" valor={String(alumnos.activos)}>
        <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>{alumnos.conPago} con pago · {alumnos.manuales} {alumnos.manuales === 1 ? "manual" : "manuales"}</p>
        <Variacion atual={alumnos.nuevos} anterior={alumnos.nuevosAnterior} rotulo={rotuloAnterior} />
      </Tarjeta>
      <Tarjeta icone={Receipt} rotulo="Ticket medio" valor={dinero(moedas.ARS.ticket, ars)}>
        {emReais(moedas, "ticket")}
        <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>{moedas.ARS.pagos + moedas.BRL.pagos} pagos · {alumnos.nuevos} alumnos nuevos</p>
      </Tarjeta>
    </div>
  );
}
