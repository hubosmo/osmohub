import { prisma } from "@/lib/db/prisma";

// Mantém a tabela users alinhada com o usuário do Supabase Auth. Não lança erro: login e cadastro
// não dependem disso, e o próximo login tenta de novo.
export async function sincronizarUsuario(user: { id: string; email: string; nome: string }): Promise<void> {
  try {
    const antes = await prisma.user.findUnique({ where: { id: user.id }, select: { email: true } });
    await prisma.user.upsert({
      where: { id: user.id },
      create: { id: user.id, email: user.email, nome: user.nome },
      update: { email: user.email },
    });
    // O acesso é ligado ao e-mail (ADR 0049): quem troca o e-mail leva os seus
    if (antes && antes.email.toLowerCase() !== user.email.toLowerCase()) {
      await prisma.acceso.updateMany({ where: { email: antes.email.toLowerCase() }, data: { email: user.email.toLowerCase() } });
    }
  } catch (error) {
    console.error("[sincronizarUsuario] falha ao sincronizar com o banco:", error);
  }
}

// Nome escolhido em «Mi cuenta», para o painel de admin ver o mesmo que o aluno (ADR 0045)
export async function actualizarNombre(userId: string, nome: string): Promise<void> {
  try {
    await prisma.user.updateMany({ where: { id: userId }, data: { nome } });
  } catch (error) {
    console.error("[actualizarNombre]", error);
  }
}

export async function actualizarFoto(userId: string, url: string | null): Promise<void> {
  try {
    await prisma.user.updateMany({ where: { id: userId }, data: { avatar_url: url } });
  } catch (error) {
    console.error("[actualizarFoto]", error);
  }
}
