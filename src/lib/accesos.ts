// Regras de data dos acessos (ADR 0049). O acesso vale até o fim do dia do vencimento, no horário da Argentina.

export const PLAZOS = [
  { id: "1", label: "1 mes", meses: 1 },
  { id: "6", label: "6 meses", meses: 6 },
  { id: "12", label: "12 meses", meses: 12 },
] as const;

export type Plazo = (typeof PLAZOS)[number]["id"] | "fecha";

const ZONA = "America/Argentina/Buenos_Aires";

// "2026-12-27", como o campo de data usa
export function diaNaArgentina(data: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: ZONA }).format(data);
}

export function formatarVencimento(data: Date): string {
  return new Intl.DateTimeFormat("es-AR", { timeZone: ZONA, day: "2-digit", month: "2-digit", year: "numeric" }).format(data);
}

// 31/01 + 1 mês cai no último dia de fevereiro, não em março
function somarMeses(dia: string, meses: number): string {
  const [a, m, d] = dia.split("-").map(Number);
  const ultimo = new Date(Date.UTC(a, m - 1 + meses + 1, 0)).getUTCDate();
  return new Date(Date.UTC(a, m - 1 + meses, Math.min(d, ultimo))).toISOString().slice(0, 10);
}

// Fim do dia (na Argentina) `meses` depois de `base`: o vencimento de um acesso pago
export function venceDepoisDe(base: Date, meses: number): Date {
  return new Date(`${somarMeses(diaNaArgentina(base), meses)}T23:59:59-03:00`);
}

// null quando a data escolhida é inválida ou já passou
export function calcularVencimento(plazo: Plazo, fecha: string | undefined, agora = new Date()): Date | null {
  const hoje = diaNaArgentina(agora);
  const escolhido = PLAZOS.find((p) => p.id === plazo);
  const dia = escolhido ? somarMeses(hoje, escolhido.meses) : fecha;
  if (!dia || !/^\d{4}-\d{2}-\d{2}$/.test(dia) || dia < hoje) return null;
  const fim = new Date(`${dia}T23:59:59-03:00`);
  // Recusa datas que não existem (ex.: 31/02)
  return Number.isNaN(fim.getTime()) || diaNaArgentina(fim) !== dia ? null : fim;
}
