"use server";

import { getSessionUser } from "@/lib/auth/session";
import { getAlunoParaPdf, getArvoreParaPdf, getDadosPdfTemas } from "@/lib/db/pdf";
import type { AlunoPdf, ArvorePdf, DadosPdfTema } from "@/lib/pdf/tipos";
import { nombreDelUsuario } from "@/lib/perfil";
import { estadoDeAcesso } from "@/lib/auth/acceso-contenido";
import { cursosDosTopicos } from "@/lib/db/prueba";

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
  // O PDF é só de quem tem acesso pago: na prova gratuita não sai (ADR 0050)
  if ((await estadoDeAcesso(await cursosDosTopicos(ids))).modo !== "libre") return null;
  const nomeDaSessao = nombreDelUsuario(user);
  const [temas, aluno] = await Promise.all([
    getDadosPdfTemas(ids).catch(() => null),
    getAlunoParaPdf(user.id, user.email, nomeDaSessao),
  ]);
  return temas ? { temas, aluno } : null;
}
