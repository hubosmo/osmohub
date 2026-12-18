import type { JSONContent } from "@tiptap/react";

export type TabelaParaPdf = {
  titulo: string;
  // Cabeçalhos das colunas além de «Concepto» e «Descripción» (vazio = tabela sem linha de cabeçalho)
  cabecalhos: string[];
  linhas: { categoria: string; conteudo: string; extras: string[] }[];
};

// Tudo o que o PDF de um tema precisa. Só dados simples: sai da action para o navegador, onde o PDF é montado.
export type DadosPdfTema = {
  titulo: string;
  descricaoCurta: string | null;
  // HTML do campo «objetivo» (ou texto simples)
  objetivo: string | null;
  artigo: JSONContent | null;
  tabelas: TabelaParaPdf[];
  area: string;
  // Nível acima da área (UP, na Oxígeno)
  disciplina: string;
  curso: string;
  // Cor do nível mais específico que tiver (#rrggbb) e fundos candidatos, do mais para o menos específico (tema claro)
  corDestaque: string | null;
  fundosClaros: string[];
};
