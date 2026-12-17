import { prisma } from "./prisma";
import { CAMPOS_FUNDO, type DestaqueDoNivel } from "./cursos";

// Cor própria da disciplina (UP na Oxígeno); cor null = herda a do curso
export async function getCorDaDisciplina(cursoSlug: string, disciplinaSlug: string): Promise<DestaqueDoNivel | null> {
  const d = await prisma.disciplina.findFirst({
    where: { slug: disciplinaSlug, curso: { slug: cursoSlug } },
    select: { cor_destaque: true, nome: true },
  });
  return d ? { cor: d.cor_destaque, nome: d.nome } : null;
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
              videos_extras: { select: { tipo: true } },
              artigo: { select: { id: true } },
            },
          },
        },
      },
    },
  });
}
