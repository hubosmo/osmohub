"use server";

import { getSessionUser } from "@/lib/auth/session";
import { getDadosPdfTema } from "@/lib/db/pdf";
import type { DadosPdfTema } from "@/lib/pdf/tipos";

// Entrega o conteúdo de um tema publicado para o aluno logado montar o PDF no navegador
export async function obterDadosPdfTemaAction(topicoId: string): Promise<DadosPdfTema | null> {
  const user = await getSessionUser();
  if (!user) return null;
  return getDadosPdfTema(topicoId).catch(() => null);
}
