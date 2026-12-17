import { prisma } from "./prisma";
import { CAMPOS_FUNDO, type DestaqueDoNivel } from "./cursos";

// Cor própria da área (ex. Anatomía Normal); cor null = herda a da disciplina / curso
export async function getCorDaArea(cursoSlug: string, disciplinaSlug: string, areaSlug: string): Promise<DestaqueDoNivel | null> {
  const a = await prisma.area.findFirst({
    where: { slug: areaSlug, disciplina: { slug: disciplinaSlug, curso: { slug: cursoSlug } } },
    select: { cor_destaque: true, nome: true },
  });
  return a ? { cor: a.cor_destaque, nome: a.nome } : null;
}

export function getFundoDaArea(cursoSlug: string, disciplinaSlug: string, areaSlug: string) {
  return prisma.area.findFirst({
    where: { slug: areaSlug, disciplina: { slug: disciplinaSlug, curso: { slug: cursoSlug } } },
    select: CAMPOS_FUNDO,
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
          videos_extras: { select: { tipo: true } },
          artigo: { select: { id: true, content: true, tempo_leitura_min: true } },
        },
      },
    },
  });
}
