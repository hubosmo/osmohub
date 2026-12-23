import { prisma } from "@/lib/db/prisma";
import { PONTUACAO_APROVACAO, calcularStatusTopico, type PartesTopico, type StatusTopico } from "@/lib/progresso";
import { provedorDoVideo } from "@/lib/video/provedor";

export async function getProgressoTopico(usuarioId: string, topicoId: string): Promise<{ artigoLido: boolean; videoAssistido: boolean; videoPosicaoSeg: number }> {
  const row = await prisma.progressoTopico.findUnique({
    where: { usuario_id_topico_id: { usuario_id: usuarioId, topico_id: topicoId } },
    select: { artigo_lido: true, video_assistido: true, video_posicao_seg: true },
  });
  return { artigoLido: row?.artigo_lido ?? false, videoAssistido: row?.video_assistido ?? false, videoPosicaoSeg: row?.video_posicao_seg ?? 0 };
}

// Grava (ou limpa, com 0) o ponto em que o aluno parou no vídeo principal do tema
export async function registrarPosicaoVideo(usuarioId: string, topicoId: string, segundos: number) {
  const valor = segundos > 0 ? segundos : null;
  return prisma.progressoTopico.upsert({
    where: { usuario_id_topico_id: { usuario_id: usuarioId, topico_id: topicoId } },
    create: { usuario_id: usuarioId, topico_id: topicoId, video_posicao_seg: valor },
    update: { video_posicao_seg: valor },
    select: { topico_id: true },
  });
}

// Os dois vídeos de «Continúa tu estudio»: o que ficou pela metade (o mais recente) e o último que terminou.
// O momento vem de atualizado_em da linha de progresso, então é uma boa aproximação, não a hora exata.
export async function getAtividadeDeVideo(usuarioId: string): Promise<{ seguirId: string | null; ultimoId: string | null }> {
  const [seguir, ultimo] = await Promise.all([
    prisma.progressoTopico.findFirst({
      where: { usuario_id: usuarioId, video_posicao_seg: { gt: 0 }, video_assistido: false },
      orderBy: { atualizado_em: "desc" },
      select: { topico_id: true },
    }),
    prisma.progressoTopico.findFirst({
      where: { usuario_id: usuarioId, video_assistido: true },
      orderBy: { atualizado_em: "desc" },
      select: { topico_id: true },
    }),
  ]);
  return { seguirId: seguir?.topico_id ?? null, ultimoId: ultimo?.topico_id ?? null };
}

// Onde o aluno parou em cada vídeo (tema → segundos): só os que ficaram pela metade
export async function getPosicoesDeVideo(usuarioId: string): Promise<Record<string, number>> {
  const linhas = await prisma.progressoTopico.findMany({
    where: { usuario_id: usuarioId, video_posicao_seg: { gt: 0 } },
    select: { topico_id: true, video_posicao_seg: true },
  });
  return Object.fromEntries(linhas.map((l) => [l.topico_id, l.video_posicao_seg ?? 0]));
}

export async function registrarVideoAssistido(usuarioId: string, topicoId: string) {
  return prisma.progressoTopico.upsert({
    where: { usuario_id_topico_id: { usuario_id: usuarioId, topico_id: topicoId } },
    create: { usuario_id: usuarioId, topico_id: topicoId, video_assistido: true },
    update: { video_assistido: true },
    select: { topico_id: true },
  });
}

export async function registrarArtigoLido(usuarioId: string, topicoId: string) {
  return prisma.progressoTopico.upsert({
    where: { usuario_id_topico_id: { usuario_id: usuarioId, topico_id: topicoId } },
    create: { usuario_id: usuarioId, topico_id: topicoId, artigo_lido: true },
    update: { artigo_lido: true },
    select: { topico_id: true },
  });
}

export async function existeTopicoPublicado(topicoId: string): Promise<boolean> {
  const topico = await prisma.topico.findFirst({ where: { id: topicoId, publicado: true }, select: { id: true } });
  return topico !== null;
}

// Status (artigo lido e quiz aprovado) de vários tópicos de uma vez, com a mesma regra da página do tópico.
export async function getStatusDosTopicos(usuarioId: string, topicoIds: string[]): Promise<Record<string, StatusTopico | null>> {
  const partes = await getPartesDosTopicos(usuarioId, topicoIds);
  return Object.fromEntries(Object.entries(partes).map(([id, p]) => [id, calcularStatusTopico(p)]));
}

// O que cada tópico tem de mensurável e o que o aluno já fez
export async function getPartesDosTopicos(usuarioId: string, topicoIds: string[]): Promise<Record<string, PartesTopico>> {
  if (topicoIds.length === 0) return {};

  const [topicos, progresso] = await Promise.all([
    prisma.topico.findMany({
      where: { id: { in: topicoIds } },
      select: {
        id: true,
        video_ativo: true,
        video: { select: { youtube_url: true } },
        artigo_ativo: true,
        artigo: { select: { id: true } },
        quizzes: { select: { quiz: { select: { id: true, publicado: true } } } },
      },
    }),
    prisma.progressoTopico.findMany({
      where: { usuario_id: usuarioId, topico_id: { in: topicoIds } },
      select: { topico_id: true, video_assistido: true, artigo_lido: true },
    }),
  ]);

  const quizIds = topicos.flatMap((t) => t.quizzes.map((q) => q.quiz.id));
  const melhorPorQuiz = new Map<string, number>();
  if (quizIds.length > 0) {
    const melhores = await prisma.tentativaQuiz.groupBy({
      by: ["quiz_id"],
      where: { usuario_id: usuarioId, quiz_id: { in: quizIds } },
      _max: { pontuacao: true },
    });
    for (const m of melhores) melhorPorQuiz.set(m.quiz_id, m._max.pontuacao ?? 0);
  }

  return montarPartes(
    topicos,
    new Set(progresso.filter((p) => p.artigo_lido).map((p) => p.topico_id)),
    new Set(progresso.filter((p) => p.video_assistido).map((p) => p.topico_id)),
    melhorPorQuiz,
  );
}

// O que um tema tem de mensurável e o que o aluno já fez, calculado em memória a partir de dados já buscados
export type TemaParaPartes = {
  id: string;
  video_ativo: boolean;
  video: { youtube_url: string | null } | null;
  artigo_ativo: boolean;
  artigo: { id: string } | null;
  quizzes: { quiz: { id: string; publicado: boolean } }[];
};

export function montarPartes(
  topicos: TemaParaPartes[],
  lidos: ReadonlySet<string>,
  assistidos: ReadonlySet<string>,
  melhorPorQuiz: ReadonlyMap<string, number>,
): Record<string, PartesTopico> {
  const resultado: Record<string, PartesTopico> = {};
  for (const t of topicos) {
    const publicados = t.quizzes.map((q) => q.quiz).filter((q) => q.publicado);
    resultado[t.id] = {
      temVideo: t.video_ativo && provedorDoVideo(t.video?.youtube_url) !== null,
      videoAssistido: assistidos.has(t.id),
      temQuiz: publicados.length > 0,
      quizAprovado: publicados.some((q) => (melhorPorQuiz.get(q.id) ?? 0) >= PONTUACAO_APROVACAO),
      temArtigo: t.artigo_ativo && t.artigo !== null,
      artigoLido: lidos.has(t.id),
    };
  }
  return resultado;
}
