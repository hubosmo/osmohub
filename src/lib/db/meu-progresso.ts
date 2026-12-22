import { prisma } from "@/lib/db/prisma";
import { getPartesDosTopicos } from "@/lib/db/progresso";
import { PONTUACAO_APROVACAO, calcularStatusTopico, resumoProgresso, type StatusTopico } from "@/lib/progresso";

export type ProgressoMateria = { slug: string; nome: string; cor: string | null; completos: number; total: number; path: string };
export type ProgressoUp = { slug: string; nome: string; completos: number; total: number; materias: ProgressoMateria[] };
// Cuestionario já tentado e ainda abaixo da nota de aprovação
export type ParaRepasar = { quizId: string; titulo: string; melhor: number; tema: string; materia: string; up: string };
export type ProgressoCurso = {
  slug: string;
  nome: string;
  completos: number;
  total: number;
  cuestionariosAprobados: number;
  cuestionariosTotal: number;
  ups: ProgressoUp[];
  repasar: ParaRepasar[];
};

const MAXIMO_REPASAR = 6;

// Progresso do aluno por curso → UP → matéria, com a mesma regra de «tema completo» da página do tema.
// Com `cursoSlug`, só calcula esse curso (o painel precisa de um só) e o devolve apenas se tiver temas mensuráveis;
// sem ele (página «Mi progreso»), devolve todos os cursos publicados, mesmo os ainda sem temas.
export async function getMeuProgresso(usuarioId: string, cursoSlug?: string): Promise<ProgressoCurso[]> {
  const cursos = await prisma.curso.findMany({
    where: { publicado: true, ...(cursoSlug ? { slug: cursoSlug } : {}) },
    orderBy: [{ ordem: "asc" }, { nome: "asc" }],
    select: {
      slug: true,
      nome: true,
      disciplinas: {
        where: { publicado: true },
        orderBy: [{ ordem: "asc" }, { nome: "asc" }],
        select: {
          slug: true,
          nome: true,
          cor_destaque: true,
          areas: {
            where: { publicado: true },
            orderBy: [{ ordem: "asc" }, { nome: "asc" }],
            select: {
              slug: true,
              nome: true,
              cor_destaque: true,
              topicos: {
                where: { publicado: true },
                orderBy: { ordem: "asc" },
                select: {
                  id: true,
                  titulo: true,
                  quizzes: { select: { quiz: { select: { id: true, titulo: true, publicado: true } } } },
                },
              },
            },
          },
        },
      },
    },
  });

  const temaIds = cursos.flatMap((c) => c.disciplinas.flatMap((d) => d.areas.flatMap((a) => a.topicos.map((t) => t.id))));
  const quizIds = [...new Set(cursos.flatMap((c) => c.disciplinas.flatMap((d) => d.areas.flatMap((a) => a.topicos.flatMap((t) => t.quizzes.filter((q) => q.quiz.publicado).map((q) => q.quiz.id))))))];
  // Em paralelo: o que cada tema tem de mensurável e a melhor nota de cada cuestionario
  const [partes, melhores] = await Promise.all([
    getPartesDosTopicos(usuarioId, temaIds),
    quizIds.length > 0
      ? prisma.tentativaQuiz.groupBy({ by: ["quiz_id"], where: { usuario_id: usuarioId, quiz_id: { in: quizIds } }, _max: { pontuacao: true } })
      : [],
  ]);
  const status: Record<string, StatusTopico | null> = {};
  for (const [id, p] of Object.entries(partes)) status[id] = calcularStatusTopico(p);
  const melhorPorQuiz = new Map<string, number>();
  for (const m of melhores) melhorPorQuiz.set(m.quiz_id, m._max.pontuacao ?? 0);

  return cursos.map((curso) => {
    const vistos = new Set<string>();
    const repasar: ParaRepasar[] = [];

    const ups = curso.disciplinas.map((disciplina) => {
      const materias = disciplina.areas.map((area) => {
        for (const tema of area.topicos) {
          for (const { quiz } of tema.quizzes) {
            if (!quiz.publicado || vistos.has(quiz.id)) continue;
            vistos.add(quiz.id);
            const melhor = melhorPorQuiz.get(quiz.id);
            if (melhor !== undefined && melhor < PONTUACAO_APROVACAO) {
              repasar.push({ quizId: quiz.id, titulo: quiz.titulo, melhor, tema: tema.titulo, materia: area.nome, up: disciplina.nome });
            }
          }
        }
        const { completos, total } = resumoProgresso(area.topicos, status);
        return {
          slug: area.slug,
          nome: area.nome,
          cor: area.cor_destaque ?? disciplina.cor_destaque,
          completos,
          total,
          path: `/cursos/${curso.slug}/${disciplina.slug}/${area.slug}`,
        };
      });
      return {
        slug: disciplina.slug,
        nome: disciplina.nome,
        completos: materias.reduce((s, m) => s + m.completos, 0),
        total: materias.reduce((s, m) => s + m.total, 0),
        materias: materias.filter((m) => m.total > 0),
      };
    }).filter((u) => u.total > 0);

    repasar.sort((a, b) => a.melhor - b.melhor);
    return {
      slug: curso.slug,
      nome: curso.nome,
      completos: ups.reduce((s, u) => s + u.completos, 0),
      total: ups.reduce((s, u) => s + u.total, 0),
      cuestionariosAprobados: [...vistos].filter((id) => (melhorPorQuiz.get(id) ?? 0) >= PONTUACAO_APROVACAO).length,
      cuestionariosTotal: vistos.size,
      ups,
      repasar: repasar.slice(0, MAXIMO_REPASAR),
    };
  }).filter((c) => cursoSlug !== undefined ? c.total > 0 : true);
}
