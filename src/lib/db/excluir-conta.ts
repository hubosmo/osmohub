import { prisma } from "@/lib/db/prisma";

// Apaga tudo o que o banco guarda do aluno (ADR 0046). Progresso e tentativas não têm cascata; pastas, novedades
// vistas e datas do calendário caem junto com o usuário. `deleteMany`: repetir depois de uma falha não dá erro.
export async function excluirDadosDoAluno(userId: string): Promise<void> {
  await prisma.$transaction([
    prisma.progressoTopico.deleteMany({ where: { usuario_id: userId } }),
    prisma.tentativaQuiz.deleteMany({ where: { usuario_id: userId } }),
    prisma.user.deleteMany({ where: { id: userId } }),
  ]);
}
