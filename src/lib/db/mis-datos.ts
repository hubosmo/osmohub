import { prisma } from "@/lib/db/prisma";

// Tudo o que guardamos ligado ao aluno, para «Descargar mis datos» (ADR 0046). Sempre filtrado pelo id da sessão.
export async function getMisDatos(userId: string) {
  const [cuenta, progreso, cuestionarios, carpetas, calendario, logros] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { email: true, nome: true, avatar_url: true, criado_em: true } }),
    prisma.progressoTopico.findMany({
      where: { usuario_id: userId },
      select: { video_assistido: true, artigo_lido: true, video_posicao_seg: true, atualizado_em: true, topico: { select: { titulo: true } } },
    }),
    prisma.tentativaQuiz.findMany({
      where: { usuario_id: userId },
      orderBy: { criado_em: "asc" },
      select: { pontuacao: true, tempo_gasto_seg: true, respostas: true, criado_em: true, quiz: { select: { titulo: true } } },
    }),
    prisma.pasta.findMany({
      where: { usuario_id: userId },
      select: { id: true, pai_id: true, nome: true, descricao: true, criado_em: true, itens: { select: { concluido: true, topico: { select: { titulo: true } } } } },
    }),
    prisma.eventoEstudio.findMany({
      where: { usuario_id: userId },
      orderBy: { fecha: "asc" },
      select: { tipo: true, titulo: true, fecha: true, hora: true, enfasis: true, criado_em: true },
    }),
    prisma.conquistaAlumno.findMany({ where: { usuario_id: userId }, orderBy: { criado_em: "asc" }, select: { chave: true, criado_em: true } }),
  ]);
  return { cuenta, progreso, cuestionarios, carpetas, calendario, logros };
}
