import { prisma } from "./prisma";
import { comTermoNormalizado } from "@/lib/termo";

export function getNavData() {
  return prisma.curso.findMany({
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

// Cor própria da disciplina (UP na Oxígeno); cor null = herda a do curso
export async function getCorDaDisciplina(cursoSlug: string, disciplinaSlug: string): Promise<DestaqueDoNivel | null> {
  const d = await prisma.disciplina.findFirst({
    where: { slug: disciplinaSlug, curso: { slug: cursoSlug } },
    select: { cor_destaque: true, nome: true },
  });
  return d ? { cor: d.cor_destaque, nome: d.nome } : null;
}

// Cor própria da área (ex. Anatomía Normal); cor null = herda a da disciplina / curso
export async function getCorDaArea(cursoSlug: string, disciplinaSlug: string, areaSlug: string): Promise<DestaqueDoNivel | null> {
  const a = await prisma.area.findFirst({
    where: { slug: areaSlug, disciplina: { slug: disciplinaSlug, curso: { slug: cursoSlug } } },
    select: { cor_destaque: true, nome: true },
  });
  return a ? { cor: a.cor_destaque, nome: a.nome } : null;
}

// Fundos próprios das páginas do curso (componente FundoDeTela)
const CAMPOS_FUNDO = {
  fundo_url: true, fundo_url_light: true, fundo_mobile_url: true, fundo_mobile_url_light: true, fundo_desfoque: true,
} as const;

export function getFundoDoCurso(slug: string) {
  return prisma.curso.findUnique({ where: { slug }, select: CAMPOS_FUNDO });
}

export function getFundoDaArea(cursoSlug: string, disciplinaSlug: string, areaSlug: string) {
  return prisma.area.findFirst({
    where: { slug: areaSlug, disciplina: { slug: disciplinaSlug, curso: { slug: cursoSlug } } },
    select: CAMPOS_FUNDO,
  });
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

export function getDisciplinaPorSlug(cursoSlug: string, disciplinaSlug: string) {
  return prisma.disciplina.findFirst({
    where: { slug: disciplinaSlug, curso: { slug: cursoSlug } },
    include: {
      curso: { select: { slug: true, nome: true } },
      areas: {
        where: { publicado: true },
        orderBy: { ordem: "asc" },
        select: {
          id: true,
          slug: true,
          nome: true,
          descricao: true,
          capa_url: true,
          capa_url_light: true,
          ...CAMPOS_FUNDO,
          topicos: {
            where: { publicado: true },
            orderBy: { ordem: "asc" },
            select: {
              id: true,
              slug: true,
              titulo: true,
              descricao_curta: true,
              duracao_estimada_min: true,
              video: { select: { id: true } },
              artigo: { select: { id: true } },
            },
          },
        },
      },
    },
  });
}

export function getAreaPorSlug(
  cursoSlug: string,
  disciplinaSlug: string,
  areaSlug: string
) {
  return prisma.area.findFirst({
    where: {
      slug: areaSlug,
      disciplina: { slug: disciplinaSlug, curso: { slug: cursoSlug } },
    },
    include: {
      disciplina: {
        select: {
          slug: true,
          nome: true,
          cor_destaque: true,
          curso: { select: { slug: true, nome: true } },
        },
      },
      topicos: {
        where: { publicado: true },
        orderBy: { ordem: "asc" },
        include: {
          video: { select: { id: true } },
          artigo: { select: { id: true, content: true, tempo_leitura_min: true } },
        },
      },
    },
  });
}

export async function getTopicoPorSlug(
  cursoSlug: string,
  disciplinaSlug: string,
  areaSlug: string,
  topicoSlug: string
) {
  const topico = await prisma.topico.findFirst({
    where: {
      slug: topicoSlug,
      area: {
        slug: areaSlug,
        disciplina: { slug: disciplinaSlug, curso: { slug: cursoSlug } },
      },
    },
    include: {
      area: {
        select: {
          slug: true,
          nome: true,
          capa_url: true,
          capa_url_light: true,
          disciplina: {
            select: {
              slug: true,
              nome: true,
              curso: { select: { slug: true, nome: true } },
            },
          },
          topicos: {
            where: { publicado: true },
            orderBy: { ordem: "asc" },
            select: { id: true, slug: true, titulo: true, ordem: true },
          },
        },
      },
      video: { select: { id: true, titulo: true, descricao: true, legenda: true, youtube_url: true, mux_playback_id: true, thumbnail_url: true, duracao_seg: true } },
      artigo: { select: { id: true, content: true, tempo_leitura_min: true } },
      imagens: {
        where: { grupo_id: null },
        orderBy: { ordem: "asc" },
        select: { id: true, url: true, legenda: true, ordem: true },
      },
      grupos_imagens: {
        orderBy: { ordem: "asc" },
        select: {
          id: true,
          titulo: true,
          legenda: true,
          modo_legenda: true,
          ordem: true,
          imagens: {
            orderBy: { ordem: "asc" },
            select: { id: true, url: true, legenda: true },
          },
        },
      },
      tabelas: {
        orderBy: { ordem: "asc" },
        select: {
          id: true,
          titulo: true,
          tipo: true,
          cabecalhos: true,
          linhas: {
            orderBy: { ordem: "asc" },
            select: { id: true, categoria: true, conteudo: true, valores_extra: true },
          },
        },
      },
      quizzes: {
        orderBy: { ordem: "asc" },
        include: {
          quiz: {
            select: {
              id: true,
              titulo: true,
              descricao: true,
              capa_url: true,
              publicado: true,
              _count: { select: { questoes: true } },
              questoes: {
                select: { termo: true },
                orderBy: { ordem: "asc" },
              },
            },
          },
        },
      },
      _count: { select: { imagens: true, grupos_imagens: true } },
    },
  });
  return topico && {
    ...topico,
    quizzes: topico.quizzes.map((j) => ({ ...j, quiz: { ...j.quiz, questoes: j.quiz.questoes.map(comTermoNormalizado) } })),
  };
}

export async function getUltimoTopico(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { ultimo_topico_id: true },
  });

  const topicoId = user?.ultimo_topico_id;
  if (!topicoId) return null;

  const topico = await prisma.topico.findUnique({
    where: { id: topicoId },
    select: {
      id: true,
      slug: true,
      titulo: true,
      descricao_curta: true,
      area: {
        select: {
          slug: true,
          nome: true,
          capa_url: true,
          capa_url_light: true,
          _count: { select: { topicos: true } },
          disciplina: {
            select: {
              slug: true,
              nome: true,
              curso: { select: { slug: true, nome: true } },
            },
          },
        },
      },
    },
  });

  if (!topico) return null;

  const { area } = topico;
  const { disciplina } = area;
  return {
    topicoId: topico.id,
    path: `/cursos/${disciplina.curso.slug}/${disciplina.slug}/${area.slug}/${topico.slug}`,
    titulo: topico.titulo,
    descricao: topico.descricao_curta ?? null,
    areaNome: area.nome,
    disciplinaNome: disciplina.nome,
    cursoNome: disciplina.curso.nome,
    thumbnail: area.capa_url ?? null,
    thumbnailLight: area.capa_url_light ?? null,
    totalTopicos: area._count.topicos,
  };
}
