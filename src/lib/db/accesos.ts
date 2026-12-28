import { prisma } from "@/lib/db/prisma";

export async function listarCursosParaAcesso(): Promise<{ id: string; nome: string }[]> {
  return prisma.curso.findMany({ select: { id: true, nome: true }, orderBy: [{ ordem: "asc" }, { nome: "asc" }] });
}

export async function nombresDeCursos(ids: string[]): Promise<string[]> {
  return (await prisma.curso.findMany({ where: { id: { in: ids } }, select: { nome: true }, orderBy: { ordem: "asc" } })).map((c) => c.nome);
}

// O nome informado pelo admin no acesso mais recente desse e-mail, para uma conta ainda sem nome
export async function nombreDelAcceso(email: string): Promise<string | null> {
  const linha = await prisma.acceso.findFirst({ where: { email: email.toLowerCase(), nome: { not: null } }, orderBy: { atualizado_em: "desc" }, select: { nome: true } });
  return linha?.nome ?? null;
}

export async function temAlgumAcceso(email: string): Promise<boolean> {
  return (await prisma.acceso.count({ where: { email } })) > 0;
}

// Liberação manual: dar de novo para o mesmo e-mail e disciplina só troca o vencimento
export async function darAccesoManual(email: string, nome: string | null, cursoIds: string[], venceEm: Date): Promise<void> {
  await prisma.$transaction(
    cursoIds.map((curso_id) =>
      prisma.acceso.upsert({
        where: { email_curso_id_origem: { email, curso_id, origem: "manual" } },
        create: { email, nome, curso_id, vence_em: venceEm },
        // Renovar sem escrever o nome não apaga o que já havia
        update: { vence_em: venceEm, ...(nome ? { nome } : {}) },
      }),
    ),
  );
}

export async function cambiarVencimientoDb(id: string, venceEm: Date): Promise<void> {
  await prisma.acceso.update({ where: { id }, data: { vence_em: venceEm } });
}

// Quitar a matéria do aluno: apaga as linhas dela de todas as origens (manual e paga), senão a outra seguiria valendo
export async function quitarAccesoDb(id: string): Promise<void> {
  const linha = await prisma.acceso.findUnique({ where: { id }, select: { email: true, curso_id: true } });
  if (linha) await prisma.acceso.deleteMany({ where: { email: linha.email, curso_id: linha.curso_id } });
}

export async function destinatarioDoAcceso(id: string): Promise<{ email: string; nome: string | null } | null> {
  return prisma.acceso.findUnique({ where: { id }, select: { email: true, nome: true } });
}
