import { prisma } from "@/lib/db/prisma";

// Apaga as outras sessões do usuário na tabela `auth.sessions` do Supabase (ADR 0036). Os refresh tokens saem
// junto (ON DELETE CASCADE) e o proxy (`src/proxy.ts`), que valida a sessão no servidor a cada página, derruba o aparelho antigo.
export async function encerrarOutrasSessoes(userId: string, sessaoAtualId: string): Promise<number> {
  return prisma.$executeRaw`DELETE FROM auth.sessions WHERE user_id = ${userId}::uuid AND id <> ${sessaoAtualId}::uuid`;
}
