import { prisma } from "./prisma";

export function getNavData() {
  return prisma.curso.findMany({
    relationLoadStrategy: "join", // uma consulta para os 3 níveis (docs/performance.md, P3)
    where: { publicado: true },
    orderBy: { ordem: "asc" },
    select: {
      id: true,
      slug: true,
      nome: true,
      disciplinas: {
        where: { publicado: true },
        orderBy: [{ ordem: "asc" }, { nome: "asc" }],
        select: {
          id: true,
          slug: true,
          nome: true,
          cor_destaque: true,
          areas: {
            where: { publicado: true },
            orderBy: { ordem: "asc" },
            select: { id: true, slug: true, nome: true },
          },
        },
      },
    },
  });
}

export function getDashboardCursos() {
  return prisma.curso.findMany({
    where: { publicado: true },
    orderBy: { ordem: "asc" },
    select: {
      id: true,
      slug: true,
      nome: true,
      descricao: true,
      capa_url: true,
      capa_url_light: true,
      cor_destaque: true,
      icone: true,
      _count: { select: { disciplinas: { where: { publicado: true } } } },
    },
  });
}

export function getDashboardData() {
  return prisma.disciplina.findMany({
    where: { publicado: true },
    orderBy: [{ ordem: "asc" }, { nome: "asc" }],
    select: {
      id: true,
      slug: true,
      nome: true,
      icone: true,
      cor_destaque: true,
      curso: { select: { slug: true } },
      areas: {
        where: { publicado: true },
        orderBy: { ordem: "asc" },
        select: {
          id: true,
          slug: true,
          nome: true,
          descricao: true,
          _count: { select: { topicos: { where: { publicado: true } } } },
        },
      },
    },
  });
}

export function listarCursos() {
  return prisma.curso.findMany({
    where: { publicado: true },
    orderBy: { ordem: "asc" },
    include: {
      disciplinas: {
        where: { publicado: true },
        orderBy: [{ ordem: "asc" }, { nome: "asc" }],
        select: {
          id: true,
          slug: true,
          nome: true,
          descricao: true,
          icone: true,
          cor_destaque: true,
          _count: { select: { areas: true } },
        },
      },
    },
  });
}


// Cor e nome de um nível, para o layout que pinta a interface com a cor (marca com recursos.corPorCurso).
// O nome vai junto porque o logo escreve, embaixo do "o₂", o nome do nível que deu a cor.
export interface DestaqueDoNivel {
  cor: string | null;
  nome: string;
}

export async function getCorDoCurso(slug: string): Promise<DestaqueDoNivel | null> {
  const c = await prisma.curso.findUnique({ where: { slug }, select: { cor_destaque: true, nome: true } });
  return c ? { cor: c.cor_destaque, nome: c.nome } : null;
}

// Fundos próprios das páginas do curso (componente FundoDeTela)
export const CAMPOS_FUNDO = {
  fundo_url: true, fundo_url_light: true, fundo_mobile_url: true, fundo_mobile_url_light: true, fundo_desfoque: true,
} as const;

export function getFundoDoCurso(slug: string) {
  return prisma.curso.findUnique({ where: { slug }, select: CAMPOS_FUNDO });
}

export function getCursoPorSlug(slug: string) {
  return prisma.curso.findUnique({
    where: { slug },
    select: {
      id: true,
      slug: true,
      nome: true,
      descricao: true,
      capa_url: true,
      capa_url_light: true,
      icone: true,
      cor_destaque: true,
      exibicao_disciplinas: true,
      disciplinas: {
        where: { publicado: true },
        orderBy: [{ ordem: "asc" }, { nome: "asc" }],
        select: {
          id: true,
          slug: true,
          nome: true,
          descricao: true,
          icone: true,
          cor_destaque: true,
          capa_url: true,
          capa_url_light: true,
          capa_vertical_url: true,
          capa_vertical_url_light: true,
          _count: { select: { areas: { where: { publicado: true } } } },
        },
      },
    },
  });
}
