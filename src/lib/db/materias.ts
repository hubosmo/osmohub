import { prisma } from "@/lib/db/prisma";
import type { DadosFundo } from "@/lib/fundos";

// Matéria (área) dos questionários, tirada dos temas vinculados: nome, cor e fundo para a tela das perguntas.

export type Materia = { nome: string; cor: string | null; fundo: DadosFundo };

export async function getMateriasDosQuizzes(quizIds: string[]): Promise<Map<string, Materia[]>> {
  const vinculos = await prisma.topicoQuiz.findMany({
    where: { quiz_id: { in: quizIds }, topico: { publicado: true, area: { publicado: true } } },
    orderBy: { ordem: "asc" },
    select: {
      quiz_id: true,
      topico: {
        select: {
          area: {
            select: {
              nome: true, cor_destaque: true,
              fundo_url: true, fundo_url_light: true, fundo_mobile_url: true, fundo_mobile_url_light: true, fundo_desfoque: true,
              disciplina: { select: { cor_destaque: true, curso: { select: { cor_destaque: true } } } },
            },
          },
        },
      },
    },
  });

  const porQuiz = new Map<string, Materia[]>();
  for (const { quiz_id, topico } of vinculos) {
    const { nome, cor_destaque, disciplina, ...fundo } = topico.area;
    const materia = { nome, cor: cor_destaque ?? disciplina.cor_destaque ?? disciplina.curso.cor_destaque, fundo };
    porQuiz.set(quiz_id, [...(porQuiz.get(quiz_id) ?? []), materia]);
  }
  return porQuiz;
}
