import type { JSONContent } from "@tiptap/react";

export type TabelaParaPdf = {
  titulo: string;
  // Cabeçalhos das colunas além de «Concepto» e «Descripción» (vazio = tabela sem linha de cabeçalho)
  cabecalhos: string[];
  linhas: { categoria: string; conteudo: string; extras: string[] }[];
};

// Tudo o que o PDF de um tema precisa. Só dados simples: sai da action para o navegador, onde o PDF é montado.
export type DadosPdfTema = {
  id: string;
  titulo: string;
  descricaoCurta: string | null;
  // HTML do campo «objetivo» (ou texto simples)
  objetivo: string | null;
  artigo: JSONContent | null;
  tabelas: TabelaParaPdf[];
  areaId: string;
  area: string;
  areaDescricao: string | null;
  // Nível acima da área (UP, na Oxígeno)
  disciplinaId: string;
  disciplina: string;
  curso: string;
  // Cor do nível mais específico que tiver (#rrggbb) e fundos candidatos, do mais para o menos específico (tema claro)
  corDestaque: string | null;
  // Cor só da UP, para a portada de um PDF da UP inteira
  corDisciplina: string | null;
  fundosClaros: string[];
  // Fundo claro só do curso: vai nas páginas neutras (sumário e glosario), que não são de nenhuma matéria
  fundosClarosCurso: string[];
  // Fundos escuros candidatos para a portada, do mais para o menos específico: o da área (versão mobile primeiro,
  // que é vertical como a folha) quando o PDF é de uma só matéria, ou o do curso quando são várias
  fundosCapaArea: string[];
  fundosCapaCurso: string[];
  // Descrição do curso («Primer año UNR»), que acompanha o título na portada de várias matérias
  cursoDescricao: string | null;
  // Termos do glossário marcados no artigo do tema
  termos: { termo: string; definicao: string }[];
};

// Chave, no mapa de fundos, do fundo claro do curso (usado nas páginas que não são de uma matéria)
export const FUNDO_DO_CURSO = "curso";

// Quem gerou o PDF: o nome e o e-mail saem na portada e no rodapé de todas as páginas
export type AlunoPdf = { nome: string; email: string };

// Árvore para escolher o que entra no PDF: só temas publicados com algo para mostrar
export type ArvorePdf = {
  id: string;
  nome: string;
  disciplinas: {
    id: string;
    nome: string;
    areas: { id: string; nome: string; topicos: { id: string; titulo: string }[] }[];
  }[];
}[];

// O que o aluno escolhe incluir de cada tema
export type OpcoesPdf = { objetivo: boolean; artigo: boolean; tabelas: boolean; glossario: boolean };

// Mais temas que isto num só PDF trava o navegador
export const MAXIMO_TEMAS_PDF = 150;
// A partir daqui a janela avisa que pode demorar
export const AVISO_TEMAS_PDF = 30;
