import { prisma } from "@/lib/db/prisma";

export type AccesoAdmin = {
  id: string;
  email: string;
  nome: string | null;
  curso: string;
  venceEm: Date;
  vencido: boolean;
  temConta: boolean;
};

export async function listarCursosParaAcesso(): Promise<{ id: string; nome: string }[]> {
  return prisma.curso.findMany({ select: { id: true, nome: true }, orderBy: [{ ordem: "asc" }, { nome: "asc" }] });
}

export async function listarAccesos(): Promise<AccesoAdmin[]> {
  const linhas = await prisma.acceso.findMany({
    select: { id: true, email: true, nome: true, vence_em: true, curso: { select: { nome: true } } },
    orderBy: [{ criado_em: "desc" }, { email: "asc" }],
  });
  const contas = await prisma.user.findMany({
    where: { email: { in: linhas.map((l) => l.email), mode: "insensitive" } },
    select: { email: true },
  });
  const comConta = new Set(contas.map((c) => c.email.toLowerCase()));
  const agora = new Date();
  return linhas.map((l) => ({
    id: l.id,
    email: l.email,
    nome: l.nome,
    curso: l.curso.nome,
    venceEm: l.vence_em,
    vencido: l.vence_em < agora,
    temConta: comConta.has(l.email),
  }));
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

export async function quitarAccesoDb(id: string): Promise<void> {
  await prisma.acceso.deleteMany({ where: { id } });
}

export async function destinatarioDoAcceso(id: string): Promise<{ email: string; nome: string | null } | null> {
  return prisma.acceso.findUnique({ where: { id }, select: { email: true, nome: true } });
}
