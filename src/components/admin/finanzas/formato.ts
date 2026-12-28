import type { Moeda } from "@/lib/db/finanzas";

const SIMBOLO: Record<Moeda, string> = { ARS: "$", BRL: "R$" };

export function dinero(valor: number, moeda: string): string {
  const simbolo = SIMBOLO[moeda as Moeda] ?? `${moeda} `;
  return `${simbolo}${Math.round(valor).toLocaleString("es-AR")}`;
}

// "$1,2 M", "$450 mil": para eixos e espaços pequenos
export function dineroCorto(valor: number, moeda: string): string {
  const simbolo = SIMBOLO[moeda as Moeda] ?? "";
  if (valor >= 1_000_000) return `${simbolo}${(valor / 1_000_000).toLocaleString("es-AR", { maximumFractionDigits: 1 })} M`;
  if (valor >= 1_000) return `${simbolo}${Math.round(valor / 1_000).toLocaleString("es-AR")} mil`;
  return `${simbolo}${valor}`;
}

// Variação contra o período anterior; null quando não há base para comparar
export function variacion(atual: number, anterior: number): number | null {
  if (anterior <= 0) return null;
  return Math.round(((atual - anterior) / anterior) * 100);
}

const ZONA = "America/Argentina/Buenos_Aires";
export const fecha = (d: Date): string => new Intl.DateTimeFormat("es-AR", { timeZone: ZONA, day: "2-digit", month: "2-digit" }).format(d);
export const mesCorto = (chave: string): string =>
  new Intl.DateTimeFormat("es-AR", { month: "short", timeZone: "UTC" }).format(new Date(`${chave}-15T12:00:00Z`)).replace(".", "");

export const PLAZO: Record<string, string> = { mensual: "Mensual", semestral: "Semestral", anual: "Anual" };
