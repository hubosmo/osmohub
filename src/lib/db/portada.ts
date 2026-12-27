import { cache } from "react";
import { prisma } from "./prisma";

// Conteúdo da página pública: disciplinas publicadas e todas as unidades cadastradas nelas. Das que ainda não estão
// publicadas só o nome e a capa chegam ao visitante (ver components/marketing/montar-materias).
// `cache`: duas seções da página leem isto na mesma requisição
export const getConteudoPublico = cache(() =>
  prisma.curso.findMany({
    where: { publicado: true },
    orderBy: { ordem: "asc" },
    select: {
      slug: true,
      nome: true,
      cor_destaque: true,
      capa_url: true,
      capa_url_light: true,
      disciplinas: {
        orderBy: [{ ordem: "asc" }, { nome: "asc" }],
        select: {
          id: true,
          nome: true,
          publicado: true,
          descricao: true,
          cor_destaque: true,
          capa_url: true,
          capa_url_light: true,
          capa_vertical_url: true,
          capa_vertical_url_light: true,
          areas: {
            where: { publicado: true },
            orderBy: { ordem: "asc" },
            select: {
              id: true,
              nome: true,
              cor_destaque: true,
              // Só para contar o que há: nada disso vai para o navegador
              topicos: {
                where: { publicado: true },
                select: {
                  video_ativo: true,
                  artigo_ativo: true,
                  video: { select: { youtube_url: true } },
                  artigo: { select: { id: true } },
                  quizzes: { where: { quiz: { publicado: true } }, select: { quiz_id: true } },
                },
              },
            },
          },
        },
      },
    },
  }),
);

export type CursoPublico = Awaited<ReturnType<typeof getConteudoPublico>>[number];
export type UnidadePublica = CursoPublico["disciplinas"][number];
