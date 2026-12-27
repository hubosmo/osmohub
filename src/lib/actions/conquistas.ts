"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getUsuarioSincronizado } from "@/lib/auth/session";
import { marcarConquistasComoVistas, revisarConquistasDoAluno } from "@/lib/db/conquistas";
import type { Conquista } from "@/lib/conquistas";

const chavesSchema = z.array(z.string().min(1).max(300)).min(1).max(200);

// Confere o que o usuário da sessão alcançou e devolve as conquistas ainda não comemoradas. Nada vem do cliente.
export async function revisarConquistas(foraDoPainel: boolean): Promise<Conquista[]> {
  const user = await getUsuarioSincronizado();
  if (!user) return [];
  try {
    return await revisarConquistasDoAluno(user.id, foraDoPainel === true);
  } catch (erro) {
    // A comemoração é um extra: se falhar (ex.: tabela ainda não criada), a tela do aluno segue normal
    console.error("revisarConquistas", erro);
    return [];
  }
}

export async function marcarConquistasVistas(chaves: string[]): Promise<void> {
  const parsed = chavesSchema.safeParse(chaves);
  if (!parsed.success) return;
  const user = await getUsuarioSincronizado();
  if (!user) return;
  await marcarConquistasComoVistas(user.id, parsed.data);
  // O emblema das boas-vindas aparece depois da primeira conquista: o painel não pode voltar da memória
  revalidatePath("/dashboard");
}
