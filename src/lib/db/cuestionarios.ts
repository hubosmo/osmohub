import { prisma } from "@/lib/db/prisma";
import { comTermoNormalizado } from "@/lib/termo";

// Seção «Cuestionarios» do aluno (ADR 0027): só o que está publicado, tem questões e está ligado a um tema publicado.
// A classificação (disciplina, UP, área) e a cor vêm dos temas ligados.

const TEMA_VISIVEL = { publicado: true, area: { publicado: true } } as const;

const SELECT_CUESTIONARIO = {
  id: true,
  titulo: true,
  descricao: true,
  capa_url: true,
  publicado: true,
  _count: { select: { questoes: true } },
  topicos: {
    where: { topico: TEMA_VISIVEL },
    orderBy: { ordem: "asc" },
    select: {
      topico: {
        select: {
          id: true,
          slug: true,
          titulo: true,
          ordem: true,
          area: {
            select: {
              slug: true,
              nome: true,
              cor_destaque: true,
              ordem: true,
              disciplina: {
                select: {
                  slug: true,
                  nome: true,
                  cor_destaque: true,
                  ordem: true,
                  curso: { select: { slug: true, nome: true, cor_destaque: true, ordem: true } },
                },
              },
            },
          },
        },
      },
    },
  },
} as const;

const VISIVEL = { publicado: true, questoes: { some: {} }, topicos: { some: { topico: TEMA_VISIVEL } } } as const;

type Linha = NonNullable<Awaited<ReturnType<typeof buscarUm>>>;

function paraAluno({ topicos, ...quiz }: Linha) {
  const temas = topicos.map(({ topico }) => {
    const { area } = topico;
    const { disciplina } = area;
    const { curso } = disciplina;
    return {
      id: topico.id,
      titulo: topico.titulo,
      path: `/cursos/${curso.slug}/${disciplina.slug}/${area.slug}/${topico.slug}`,
      curso: curso.nome,
      up: disciplina.nome,
      area: area.nome,
      // A cor mais específica vale, como nas páginas de conteúdo
      cor: area.cor_destaque ?? disciplina.cor_destaque ?? curso.cor_destaque,
      // Posição na estrutura (curso, UP, matéria, tema): é a «ordem de estudo» que a seção Cuestionarios segue
      ordemRuta: [curso.ordem, disciplina.ordem, area.ordem, topico.ordem],
    };
  });
  return { ...quiz, temas };
}

export type Cuestionario = ReturnType<typeof paraAluno>;

function buscarUm(id: string) {
  return prisma.quiz.findFirst({ where: { id, ...VISIVEL }, select: SELECT_CUESTIONARIO });
}

export async function listarCuestionarios(): Promise<Cuestionario[]> {
  const linhas = await prisma.quiz.findMany({ where: VISIVEL, orderBy: { titulo: "asc" }, select: SELECT_CUESTIONARIO });
  return linhas.map(paraAluno);
}

export async function getCuestionario(id: string) {
  const [linha, termos] = await Promise.all([
    buscarUm(id),
    prisma.questao.findMany({ where: { quiz_id: id }, select: { termo: true } }),
  ]);
  return linha ? { ...paraAluno(linha), questoes: termos.map(comTermoNormalizado) } : null;
}

// Perguntas de vários questionários juntas, para a prática personalizada (inclui a resposta correta, como na sessão comum)
export async function getPreguntasDePractica(quizIds: string[]) {
  const preguntas = await prisma.questao.findMany({
    where: { quiz_id: { in: quizIds }, quiz: { publicado: true } },
    orderBy: [{ quiz_id: "asc" }, { ordem: "asc" }],
    select: {
      id: true, quiz_id: true, enunciado: true, tipo: true, imagem_url: true, explicacao: true, termo: true,
      opcoes: { orderBy: { ordem: "asc" }, select: { id: true, texto: true, imagem_url: true, correta: true } },
    },
  });
  return preguntas.map(comTermoNormalizado);
}
