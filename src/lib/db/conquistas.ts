import { prisma } from "@/lib/db/prisma";
import { getMeuProgresso, type ProgressoCurso } from "@/lib/db/meu-progresso";
import { CHAVE_BIENVENIDA, chavesAlcancadas, conquistaPorChave, montarGaleria, type Conquista, type ConquistaDaGaleria, type MedidasDoAluno } from "@/lib/conquistas";
import { PONTUACAO_APROVACAO } from "@/lib/progresso";

async function medirAluno(usuarioId: string, cursosProntos?: ProgressoCurso[]): Promise<MedidasDoAluno> {
  const [videos, lecturas, melhores, cursos] = await Promise.all([
    prisma.progressoTopico.count({ where: { usuario_id: usuarioId, video_assistido: true } }),
    prisma.progressoTopico.count({ where: { usuario_id: usuarioId, artigo_lido: true } }),
    prisma.tentativaQuiz.groupBy({ by: ["quiz_id"], where: { usuario_id: usuarioId }, _max: { pontuacao: true } }),
    cursosProntos ?? getMeuProgresso(usuarioId),
  ]);
  const notas = melhores.map((m) => m._max.pontuacao ?? 0);
  return {
    videos,
    lecturas,
    cuestionariosAprobados: notas.filter((n) => n >= PONTUACAO_APROVACAO).length,
    cuestionariosPerfectos: notas.filter((n) => n === 100).length,
    temas: cursos.reduce((s, c) => s + c.completos, 0),
    ups: cursos.flatMap((c) => c.ups.map((u) => ({ chave: `${c.slug}/${u.slug}`, nome: u.nome, completos: u.completos, total: u.total }))),
    cursos: cursos.map((c) => ({ slug: c.slug, nome: c.nome, completos: c.completos, total: c.total })),
  };
}

export async function getChavesDeConquista(usuarioId: string): Promise<string[]> {
  const linhas = await prisma.conquistaAlumno.findMany({ where: { usuario_id: usuarioId }, select: { chave: true } });
  return linhas.map((l) => l.chave);
}

// Grava o que o aluno acabou de alcançar e devolve tudo o que ainda não foi comemorado, na ordem em que foi ganho
// `foraDoPainel`: o aluno sem nenhuma conquista ganha a de entrada quando começa a navegar
export async function revisarConquistasDoAluno(usuarioId: string, foraDoPainel: boolean): Promise<Conquista[]> {
  const medidas = await medirAluno(usuarioId);
  const chaves = chavesAlcancadas(medidas);
  if (foraDoPainel && chaves.length === 0 && (await prisma.conquistaAlumno.count({ where: { usuario_id: usuarioId } })) === 0) {
    chaves.push(CHAVE_BIENVENIDA);
  }
  if (chaves.length > 0) {
    await prisma.conquistaAlumno.createMany({
      data: chaves.map((chave) => ({ usuario_id: usuarioId, chave })),
      skipDuplicates: true,
    });
  }
  const pendentes = await prisma.conquistaAlumno.findMany({
    where: { usuario_id: usuarioId, vista_em: null },
    orderBy: { criado_em: "asc" },
    select: { chave: true },
  });
  return pendentes
    .map((p) => conquistaPorChave(p.chave, medidas))
    .filter((c): c is Conquista => c !== null);
}

// Para «Mi progreso»: a galeria e o que está gravado (o nível conquistado não se perde). Só lê.
export async function getGaleriaDeConquistas(usuarioId: string, cursos: ProgressoCurso[]): Promise<{ galeria: ConquistaDaGaleria[]; chaves: string[] }> {
  const [medidas, chaves] = await Promise.all([medirAluno(usuarioId, cursos), getChavesDeConquista(usuarioId)]);
  return { galeria: montarGaleria(medidas, new Set(chaves)), chaves };
}

export async function marcarConquistasComoVistas(usuarioId: string, chaves: string[]): Promise<void> {
  await prisma.conquistaAlumno.updateMany({
    where: { usuario_id: usuarioId, chave: { in: chaves }, vista_em: null },
    data: { vista_em: new Date() },
  });
}
