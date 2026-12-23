import { prisma } from "./prisma";
import { comTermoNormalizado } from "@/lib/termo";

export async function getTopicoPorSlug(
  cursoSlug: string,
  disciplinaSlug: string,
  areaSlug: string,
  topicoSlug: string
) {
  const topico = await prisma.topico.findFirst({
    // Uma consulta com JOIN em vez de uma por relação (eram 18 idas ao banco, agora 4): docs/performance.md, P4
    relationLoadStrategy: "join",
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
          cor_destaque: true,
          capa_url: true,
          capa_url_light: true,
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
            select: { id: true, slug: true, titulo: true, ordem: true },
          },
        },
      },
      video: { select: { id: true, titulo: true, descricao: true, legenda: true, youtube_url: true, mux_playback_id: true, thumbnail_url: true, duracao_seg: true } },
      videos_extras: {
        orderBy: { tipo: "asc" },
        select: { id: true, tipo: true, titulo: true, descricao: true, legenda: true, youtube_url: true, duracao_seg: true },
      },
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
