// Formatos de exibição das disciplinas (UPs) dentro de um curso, escolhidos no admin
export const EXIBICOES = ["lista", "stories"] as const;

export type ExibicaoDisciplinas = (typeof EXIBICOES)[number];

export function exibicaoValida(valor: string): ExibicaoDisciplinas {
  return valor === "stories" ? "stories" : "lista";
}
