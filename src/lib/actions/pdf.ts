"use server";

import { getSessionUser } from "@/lib/auth/session";
import { getAlunoParaPdf, getArvoreParaPdf, getDadosPdfTemas } from "@/lib/db/pdf";
import type { AlunoPdf, ArvorePdf, DadosPdfTema } from "@/lib/pdf/tipos";

// As duas actions servem o aluno logado a montar o PDF no navegador: só leem conteúdo publicado e exigem sessão.

// Árvore de temas que se podem escolher
export async function obterArvorePdfAction(): Promise<ArvorePdf | null> {
  const user = await getSessionUser();
  if (!user) return null;
  return getArvoreParaPdf().catch(() => null);
}

// Conteúdo dos temas escolhidos e quem está gerando o PDF (o aluno da sessão, nunca um id vindo do cliente)
export async function obterDadosPdfTemasAction(ids: string[]): Promise<{ temas: DadosPdfTema[]; aluno: AlunoPdf } | null> {
  const user = await getSessionUser();
  if (!user?.email) return null;
  if (!Array.isArray(ids) || ids.some((i) => typeof i !== "string")) return null;
  const nomeDaSessao = typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name : null;
  const [temas, aluno] = await Promise.all([
    getDadosPdfTemas(ids).catch(() => null),
    getAlunoParaPdf(user.id, user.email, nomeDaSessao),
  ]);
  return temas ? { temas, aluno } : null;
}
