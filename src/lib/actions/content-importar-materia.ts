"use server";

import { prisma } from "@/lib/db/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import { buscarMateriasImportaveis, type MateriaImportavel } from "@/lib/db/materias-importaveis";
import { copiarFundosDaArea } from "@/lib/storage/copiar-fundos";

// Reaproveitar cor e fundos de uma matéria já configurada em outra UP (ADR 0034). A descrição e a capa quadrada
// nunca são copiadas: são específicas de cada UP.

function toSlug(str: string) {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function revalidate() {
  revalidatePath("/admin/content");
  revalidatePath("/cursos", "layout");
}

const SELECT_ORIGEM = {
  nome: true, cor_destaque: true,
  fundo_url: true, fundo_url_light: true, fundo_mobile_url: true, fundo_mobile_url_light: true, fundo_desfoque: true,
} as const;

export async function buscarMateriasParaImportar(busca: string, excluirAreaId?: string): Promise<MateriaImportavel[]> {
  await requireAdmin();
  return buscarMateriasImportaveis(String(busca ?? ""), excluirAreaId);
}

// Cria a matéria na UP com o nome, a cor e os fundos da matéria escolhida
export async function criarAreaDeMateria(disciplinaId: string, origemId: string) {
  await requireAdmin();
  const origem = await prisma.area.findUnique({ where: { id: origemId }, select: SELECT_ORIGEM });
  if (!origem) throw new Error("Esa materia ya no existe.");

  const maior = await prisma.area.aggregate({ where: { disciplina_id: disciplinaId }, _max: { ordem: true } });
  const area = await prisma.area.create({
    data: {
      nome: origem.nome,
      slug: toSlug(origem.nome),
      disciplina_id: disciplinaId,
      ordem: (maior._max.ordem ?? -1) + 1,
      cor_destaque: origem.cor_destaque,
    },
    select: { id: true },
  });
  const { dados } = await copiarFundosDaArea(origem, area.id);
  await prisma.area.update({ where: { id: area.id }, data: dados });
  redirect(`/admin/content?area=${area.id}`);
}

// Traz a cor e os fundos para uma matéria que já existe (o nome, a descrição e a capa ficam como estão)
export async function importarDaMateria(destinoId: string, origemId: string): Promise<{ falhas: number }> {
  await requireAdmin();
  if (destinoId === origemId) throw new Error("Elige otra materia.");
  const [origem, destino] = await Promise.all([
    prisma.area.findUnique({ where: { id: origemId }, select: SELECT_ORIGEM }),
    prisma.area.findUnique({ where: { id: destinoId }, select: { id: true } }),
  ]);
  if (!origem || !destino) throw new Error("Esa materia ya no existe.");

  const { dados, falhas } = await copiarFundosDaArea(origem, destino.id);
  await prisma.area.update({ where: { id: destino.id }, data: { ...dados, ...(origem.cor_destaque ? { cor_destaque: origem.cor_destaque } : {}) } });
  revalidate();
  return { falhas };
}
