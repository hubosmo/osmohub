"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/admin";
import { buscarTemasParaEnlazar, buscarTermos, excluirTermoDoGlossario, getTermoIgual, salvarTermoNoGlossario, type TemaParaEnlazar, type TermoDoGlossario } from "@/lib/db/glossario";

export async function buscarTemasDoEnlace(busca: string): Promise<TemaParaEnlazar[]> {
  await requireAdmin();
  return buscarTemasParaEnlazar(busca);
}

export async function buscarTermosDoGlossario(busca: string, idAtual?: string): Promise<TermoDoGlossario[]> {
  await requireAdmin();
  return buscarTermos(busca, idAtual);
}

export async function salvarTermo(dados: { id?: string; termo: string; definicao: string }): Promise<{ ok: true; id: string } | { ok: false; erro: string }> {
  await requireAdmin();
  const termo = dados.termo.trim();
  const definicao = dados.definicao.trim();
  if (!termo || !definicao) return { ok: false, erro: "Escribe el término y la definición." };
  try {
    const id = await salvarTermoNoGlossario({ id: dados.id, termo, definicao });
    // A definição aparece nos artigos que já usam o termo
    revalidatePath("/cursos", "layout");
    return { ok: true, id };
  } catch (e) {
    console.error("[salvarTermo]", e);
    return { ok: false, erro: "No se pudo guardar el término." };
  }
}

// Tela do glossário: diferente do editor, criar um nome que já existe é recusado em vez de atualizar o antigo
export async function guardarTermoDoGlossario(dados: { id?: string; termo: string; definicao: string }): Promise<{ ok: true } | { ok: false; erro: string }> {
  await requireAdmin();
  const igual = await getTermoIgual(dados.termo.trim(), dados.id);
  if (igual) return { ok: false, erro: `Ya existe en el glosario como «${igual}».` };
  const r = await salvarTermo(dados);
  if (!r.ok) return r;
  revalidatePath("/admin/glosario");
  return { ok: true };
}

export async function excluirTermo(id: string): Promise<{ ok: true } | { ok: false; erro: string }> {
  await requireAdmin();
  try {
    await excluirTermoDoGlossario(id);
  } catch (e) {
    console.error("[excluirTermo]", e);
    return { ok: false, erro: "No se pudo eliminar el término." };
  }
  revalidatePath("/cursos", "layout");
  revalidatePath("/admin/glosario");
  return { ok: true };
}
