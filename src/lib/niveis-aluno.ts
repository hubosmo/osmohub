// Nível do aluno em um curso (Oxígeno: disciplina), pela porcentagem de temas completos (ADR 0048). Os nomes são de
// cada marca (lib/brand.ts). Módulo puro.
import { MARCA } from "@/lib/brand";
import type { NivelConquista } from "@/lib/conquistas";

// Porcentagem mínima de cada nível, na ordem dos nomes
export const LIMIARES = [0, 10, 30, 55, 80];
// Cor e troféu de cada nível: bronze, bronze, prata, ouro, ouro
export const VISUAL_DO_NIVEL: NivelConquista[] = ["paso", "paso", "dominio", "hito", "hito"];

export type NivelDoAlunoNoCurso = {
  indice: number;
  nome: string;
  visual: NivelConquista;
  pct: number;
  // Próximo nível e quantos temas faltam; null no último
  proximo: { nome: string; faltan: number } | null;
};

export function indicePorTemas(completos: number, total: number): number {
  if (total === 0) return 0;
  const pct = (completos / total) * 100;
  return LIMIARES.reduce((indice, limiar, i) => (pct >= limiar ? i : indice), 0);
}

// `minimo`: nível já conquistado, que não se perde quando entra conteúdo novo e a porcentagem cai
export function nivelDoAluno(completos: number, total: number, minimo = 0): NivelDoAlunoNoCurso {
  const indice = Math.max(indicePorTemas(completos, total), minimo);
  const seguinte = indice + 1 < LIMIARES.length ? indice + 1 : null;
  return {
    indice,
    nome: MARCA.nomesDeNivel[indice],
    visual: VISUAL_DO_NIVEL[indice],
    pct: total > 0 ? Math.round((completos / total) * 100) : 0,
    proximo: seguinte === null ? null : { nome: MARCA.nomesDeNivel[seguinte], faltan: Math.max(Math.ceil((LIMIARES[seguinte] * total) / 100) - completos, 1) },
  };
}
