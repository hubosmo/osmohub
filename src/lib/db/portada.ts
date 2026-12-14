import { prisma } from "./prisma";

// Conteúdo da página pública: disciplinas publicadas e todas as unidades cadastradas nelas. Das que ainda não estão
// publicadas só o nome e a capa chegam ao visitante (ver components/marketing/montar-materias)
export function getConteudoPublico() {
  return prisma.curso.findMany({
    where: { publicado: true },
    orderBy: { ordem: "asc" },
    select: {
      nome: true,
      cor_destaque: true,
      disciplinas: {
        orderBy: { ordem: "asc" },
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
            select: { id: true, nome: true, cor_destaque: true, _count: { select: { topicos: { where: { publicado: true } } } } },
          },
        },
      },
    },
  });
}

export type CursoPublico = Awaited<ReturnType<typeof getConteudoPublico>>[number];
export type UnidadePublica = CursoPublico["disciplinas"][number];
