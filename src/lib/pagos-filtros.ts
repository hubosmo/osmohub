// Filtros da lista de pagamentos do admin (/admin/finanzas/pagos). Vivem no endereço e servem igual para a página
// e para o CSV, que baixa exatamente o que está filtrado. Sem acesso a banco: pode ser usado no cliente.

export const GRUPOS = ["todos", "aprobado", "pendiente", "revisar", "fallido", "devuelto"] as const;
export type GrupoPago = (typeof GRUPOS)[number];
export const ROTULO_GRUPO: Record<GrupoPago, string> = {
  todos: "Todos", aprobado: "Aprobados", pendiente: "Sin terminar", revisar: "Revisar", fallido: "Rechazados", devuelto: "Devueltos",
};
// Situação gravada em `pagos.status` de cada grupo
export const STATUS_DO_GRUPO: Record<Exclude<GrupoPago, "todos">, string[]> = {
  aprobado: ["aprobado"], pendiente: ["pendiente"], revisar: ["revisar"], fallido: ["rechazado", "cancelado"], devuelto: ["reembolsado", "contracargo"],
};

export const PERIODOS_PAGO = ["mes", "3m", "12m", "todo"] as const;
export type PeriodoPago = (typeof PERIODOS_PAGO)[number];
export const ROTULO_PERIODO: Record<PeriodoPago, string> = { mes: "Este mes", "3m": "3 meses", "12m": "12 meses", todo: "Todo" };

export const MOEDAS_PAGO = ["", "ARS", "BRL"] as const;
export const PLAZOS_PAGO = ["", "mensual", "semestral", "anual"] as const;

export type FiltrosPago = { grupo: GrupoPago; periodo: PeriodoPago; moeda: string; plazo: string; busca: string };
export const POR_PAGINA_PAGOS = 50;

type Entrada = Record<string, string | string[] | undefined>;
const um = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const dentre = <T extends string>(lista: readonly T[], v: string, padrao: T): T => (lista.includes(v as T) ? (v as T) : padrao);

export function lerFiltrosPago(q: Entrada): FiltrosPago {
  return {
    grupo: dentre(GRUPOS, um(q.estado), "todos"),
    periodo: dentre(PERIODOS_PAGO, um(q.periodo), "12m"),
    moeda: dentre(MOEDAS_PAGO, um(q.moneda), ""),
    plazo: dentre(PLAZOS_PAGO, um(q.plan), ""),
    busca: um(q.q).trim().slice(0, 100),
  };
}

// Só o que difere do padrão vai para o endereço
function parametros(f: FiltrosPago, extra: Record<string, string> = {}): string {
  const q = new URLSearchParams();
  if (f.grupo !== "todos") q.set("estado", f.grupo);
  if (f.periodo !== "12m") q.set("periodo", f.periodo);
  if (f.moeda) q.set("moneda", f.moeda);
  if (f.plazo) q.set("plan", f.plazo);
  if (f.busca) q.set("q", f.busca);
  for (const [k, v] of Object.entries(extra)) q.set(k, v);
  const texto = q.toString();
  return texto ? `?${texto}` : "";
}

export const enlacePagos = (f: FiltrosPago, mostrar?: number) => `/admin/finanzas/pagos${parametros(f, mostrar ? { mostrar: String(mostrar) } : {})}`;
export const enlaceCsv = (f: FiltrosPago) => `/admin/finanzas/pagos/csv${parametros(f)}`;
