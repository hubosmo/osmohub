// «Arma tu práctica» e tempos do questionário: regras puras, usadas no cliente e no servidor (ADR 0027).

// Tempos de sessão. `questoes` é o máximo de perguntas de um questionário comum com aquele tempo.
export const OPCIONES_TIEMPO = [
  { label: "5 min",  value: 5,  questoes: 10 },
  { label: "10 min", value: 10, questoes: 20 },
  { label: "20 min", value: 20, questoes: 40 },
  { label: "30 min", value: 30, questoes: 999 },
];

// 0 = todas
export const CANTIDADES_PRACTICA = [10, 20, 0];

// Vazio = todas as opções daquele nível
export type FiltroPractica = { curso: string; up: string; materias: string[] };
export const SIN_FILTRO: FiltroPractica = { curso: "", up: "", materias: [] };

type Tema = { curso: string; up: string; area: string };

export function temaCoincide(tema: Tema, { curso, up, materias }: FiltroPractica): boolean {
  return (!curso || tema.curso === curso) && (!up || tema.up === up) && (materias.length === 0 || materias.includes(tema.area));
}

// Um questionário ligado a vários temas entra se algum deles combina com o filtro inteiro
export function filtrarPorTema<T extends { temas: Tema[] }>(cuestionarios: T[], filtro: FiltroPractica): T[] {
  return cuestionarios.filter((c) => c.temas.some((t) => temaCoincide(t, filtro)));
}

export function urlDePractica(filtro: FiltroPractica, cantidad: number, minutos: number): string {
  const q = new URLSearchParams({ time: String(minutos), n: String(cantidad) });
  if (filtro.curso) q.set("curso", filtro.curso);
  if (filtro.up) q.set("up", filtro.up);
  filtro.materias.forEach((m) => q.append("materia", m));
  return `/quizzes/practica/session?${q}`;
}
