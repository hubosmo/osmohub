"use server";

import { prisma } from "@/lib/db/prisma";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/admin";
import { enviarImagem, removerImagem } from "@/lib/storage/upload-imagem";
import { DESFOQUE_MAXIMO_PX, FUNDOS, type DadosFundo, type NivelFundo, type VarianteFundo } from "@/lib/fundos";

function revalidate() {
  revalidatePath("/admin/content");
  revalidatePath("/cursos", "layout");
}

function fundoValido(variante: string) {
  if (!Object.hasOwn(FUNDOS, variante)) throw new Error("Fondo no válido");
  return FUNDOS[variante as VarianteFundo];
}

// O nível vem do cliente: só estes dois são aceitos, e cada um tem a sua pasta no bucket `capas`
function nivelValido(nivel: NivelFundo) {
  if (nivel === "curso") return { pasta: "cursos", buscar: (id: string) => prisma.curso.findUnique({ where: { id }, select: { id: true } }) };
  if (nivel === "area") return { pasta: "areas", buscar: (id: string) => prisma.area.findUnique({ where: { id }, select: { id: true } }) };
  throw new Error("Fondo no válido");
}

async function gravar(nivel: NivelFundo, id: string, data: Partial<DadosFundo>) {
  if (nivel === "curso") await prisma.curso.update({ where: { id }, data });
  else await prisma.area.update({ where: { id }, data });
  revalidate();
}

export async function uploadFundo(nivel: NivelFundo, id: string, variante: VarianteFundo, formData: FormData) {
  await requireAdmin();
  const { campo, arquivo } = fundoValido(variante);
  const { pasta, buscar } = nivelValido(nivel);
  const file = formData.get("fundo") as File | null;
  if (!file || file.size === 0) return;
  // Confere que o item existe antes de gravar: o ID vira caminho no Storage
  const item = await buscar(id);
  if (!item) throw new Error("Este elemento ya no existe.");

  const url = await enviarImagem("capas", `${pasta}/${item.id}/${arquivo}`, file);
  await gravar(nivel, item.id, { [campo]: url });
}

export async function removerFundo(nivel: NivelFundo, id: string, variante: VarianteFundo) {
  await requireAdmin();
  const { campo, arquivo } = fundoValido(variante);
  const { pasta, buscar } = nivelValido(nivel);
  const item = await buscar(id);
  if (!item) throw new Error("Este elemento ya no existe.");
  await gravar(nivel, item.id, { [campo]: null });
  await removerImagem("capas", `${pasta}/${item.id}/${arquivo}`);
}

export async function salvarDesfoqueFundo(nivel: NivelFundo, id: string, desfoque: number) {
  await requireAdmin();
  nivelValido(nivel);
  const valor = Math.min(DESFOQUE_MAXIMO_PX, Math.max(0, Math.round(Number(desfoque) || 0)));
  await gravar(nivel, id, { fundo_desfoque: valor });
}
