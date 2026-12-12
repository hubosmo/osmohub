// Os quatro fundos que um curso/disciplina ou uma área pode ter (compartilhado entre o painel do admin, a action e a exclusão)
export const FUNDOS = {
  pc_escuro: { campo: "fundo_url", arquivo: "fundo-dark" },
  pc_claro: { campo: "fundo_url_light", arquivo: "fundo-light" },
  mobile_escuro: { campo: "fundo_mobile_url", arquivo: "fundo-mobile-dark" },
  mobile_claro: { campo: "fundo_mobile_url_light", arquivo: "fundo-mobile-light" },
} as const;

export type VarianteFundo = keyof typeof FUNDOS;

export const DESFOQUE_MAXIMO_PX = 30;

// Níveis que têm fundo próprio
export type NivelFundo = "curso" | "area";

export type DadosFundo = {
  fundo_url: string | null;
  fundo_url_light: string | null;
  fundo_mobile_url: string | null;
  fundo_mobile_url_light: string | null;
  fundo_desfoque: number;
};
