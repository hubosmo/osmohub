"use server";

import { prisma } from "@/lib/db/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { enviarImagem, removerImagem } from "@/lib/storage/upload-imagem";
import { requireAdmin } from "@/lib/auth/admin";
import { corValida } from "@/lib/brand";
import { exibicaoValida } from "@/lib/exibicao";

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

function s(v: FormDataEntryValue | null) {
  return String(v ?? "").trim();
}

function revalidate() {
  revalidatePath("/admin/content");
  revalidatePath("/cursos", "layout");
}

// Item novo entra no fim da lista (o padrão do banco é 0, o que o punha no começo ou em posição ao acaso)
const depoisDe = (maior: { _max: { ordem: number | null } }) => (maior._max.ordem ?? -1) + 1;
const MAIOR = { _max: { ordem: true } } as const;

// ─── REORDENAÇÃO ───────────────────────────────────────

export async function reordenarItens(
  tipo: "curso" | "disciplina" | "area" | "topico",
  items: { id: string; ordem: number }[]
) {
  await requireAdmin();
  await prisma.$transaction(
    items.map(({ id, ordem }) => {
      if (tipo === "curso") return prisma.curso.update({ where: { id }, data: { ordem } });
      if (tipo === "disciplina") return prisma.disciplina.update({ where: { id }, data: { ordem } });
      if (tipo === "area") return prisma.area.update({ where: { id }, data: { ordem } });
      return prisma.topico.update({ where: { id }, data: { ordem } });
    })
  );
  revalidate();
}

// ─── CURSOS ────────────────────────────────────────────

export async function criarCursoContent(formData: FormData) {
  await requireAdmin();
  const nome = s(formData.get("nome"));
  if (!nome) return;
  const c = await prisma.curso.create({ data: { nome, slug: toSlug(nome), ordem: depoisDe(await prisma.curso.aggregate(MAIOR)) } });
  redirect(`/admin/content?curso=${c.id}`);
}

export async function atualizarCursoContent(id: string, formData: FormData) {
  await requireAdmin();
  const nome = s(formData.get("nome"));
  if (!nome) return;
  await prisma.curso.update({
    where: { id },
    data: {
      nome,
      slug: toSlug(nome),
      descricao: s(formData.get("descricao")) || null,
      icone: s(formData.get("icone")) || null,
      cor_destaque: s(formData.get("cor_destaque")) || null,
      exibicao_disciplinas: exibicaoValida(s(formData.get("exibicao_disciplinas"))),
      publicado: formData.get("publicado") === "on",
    },
  });
  revalidate();
}

// ─── DISCIPLINAS ───────────────────────────────────────

export async function criarDisciplinaContent(cursoId: string, formData: FormData) {
  await requireAdmin();
  const nome = s(formData.get("nome"));
  if (!nome) return;
  const d = await prisma.disciplina.create({
    data: { nome, slug: toSlug(nome), curso_id: cursoId, ordem: depoisDe(await prisma.disciplina.aggregate({ where: { curso_id: cursoId }, ...MAIOR })) },
  });
  redirect(`/admin/content?disciplina=${d.id}`);
}

export async function atualizarDisciplinaContent(id: string, formData: FormData) {
  await requireAdmin();
  const nome = s(formData.get("nome"));
  if (!nome) return;
  await prisma.disciplina.update({
    where: { id },
    data: {
      nome,
      slug: toSlug(nome),
      descricao: s(formData.get("descricao")) || null,
      icone: s(formData.get("icone")) || null,
      cor_destaque: s(formData.get("cor_destaque")) || null,
      publicado: formData.get("publicado") === "on",
    },
  });
  revalidate();
}

// ─── AREAS ─────────────────────────────────────────────

export async function criarAreaContent(disciplinaId: string, formData: FormData) {
  await requireAdmin();
  const nome = s(formData.get("nome"));
  if (!nome) return;
  const a = await prisma.area.create({
    data: { nome, slug: toSlug(nome), disciplina_id: disciplinaId, ordem: depoisDe(await prisma.area.aggregate({ where: { disciplina_id: disciplinaId }, ...MAIOR })) },
  });
  redirect(`/admin/content?area=${a.id}`);
}

export async function atualizarAreaContent(id: string, formData: FormData) {
  await requireAdmin();
  const nome = s(formData.get("nome"));
  if (!nome) return;
  await prisma.area.update({
    where: { id },
    data: {
      nome,
      slug: toSlug(nome),
      descricao: s(formData.get("descricao")) || null,
      // Só guarda hex válido (#RRGGBB); vazio ou inválido = sem cor própria (usa a da UP / disciplina)
      cor_destaque: corValida(s(formData.get("cor_destaque"))),
      publicado: formData.get("publicado") === "on",
    },
  });
  revalidate();
}

// ─── TÓPICOS ───────────────────────────────────────────

export async function criarTopicoContent(areaId: string, formData: FormData) {
  await requireAdmin();
  const titulo = s(formData.get("titulo"));
  if (!titulo) return;
  const t = await prisma.topico.create({
    data: {
      titulo,
      slug: toSlug(titulo),
      area_id: areaId,
      ordem: depoisDe(await prisma.topico.aggregate({ where: { area_id: areaId }, ...MAIOR })),
      objetivo: s(formData.get("objetivo")) || null,
    },
  });
  redirect(`/admin/content?topico=${t.id}`);
}

export async function atualizarTopicoContent(id: string, formData: FormData) {
  await requireAdmin();
  const titulo = s(formData.get("titulo"));
  if (!titulo) return;
  const durMin = parseInt(s(formData.get("duracao_estimada_min")));
  await prisma.topico.update({
    where: { id },
    data: {
      titulo,
      slug: toSlug(titulo),
      objetivo: s(formData.get("objetivo")) || null,
      descricao_curta: s(formData.get("descricao_curta")) || null,
      duracao_estimada_min: isNaN(durMin) ? null : durMin,
      ordem: parseInt(s(formData.get("ordem")) || "0") || 0,
    },
  });
  revalidate();
}

export async function alternarPublicacaoTema(id: string, publicado: boolean) {
  await requireAdmin();
  await prisma.topico.update({ where: { id }, data: { publicado } });
  revalidate();
}

export async function toggleTopicoSection(
  id: string,
  section: "video_ativo" | "artigo_ativo" | "atlas_ativo" | "tabelas_ativo",
  ativo: boolean
) {
  await requireAdmin();
  await prisma.topico.update({ where: { id }, data: { [section]: ativo } });
  revalidate();
}

// ─── CAPAS (CURSO / DISCIPLINA / AREA) ─────────────────

// Formatos aceitos para capa (os mesmos do bucket `capas`) e a extensão de cada um
async function uploadCapa(
  bucket: string,
  basePath: string,
  formData: FormData,
  saveFn: (url: string, field: "capa_url" | "capa_url_light") => Promise<void>
) {
  const file = formData.get("capa") as File | null;
  if (!file || file.size === 0) return;

  const variant = String(formData.get("variant") ?? "dark") === "light" ? "light" : "dark";
  const field: "capa_url" | "capa_url_light" = variant === "light" ? "capa_url_light" : "capa_url";
  await saveFn(await enviarImagem(bucket, `${basePath}-${variant}`, file), field);
  revalidate();
}

export async function uploadCapaCurso(id: string, formData: FormData) {
  await requireAdmin();
  await uploadCapa("capas", `cursos/${id}/capa`, formData, (url, field) =>
    prisma.curso.update({ where: { id }, data: { [field]: url } }).then(() => {})
  );
}

export async function uploadCapaDisciplina(id: string, formData: FormData) {
  await requireAdmin();
  await uploadCapa("capas", `disciplinas/${id}/capa`, formData, (url, field) =>
    prisma.disciplina.update({ where: { id }, data: { [field]: url } }).then(() => {})
  );
}

export async function uploadCapaVerticalDisciplina(id: string, formData: FormData) {
  await requireAdmin();
  await uploadCapa("capas", `disciplinas/${id}/capa-vertical`, formData, (url, field) =>
    prisma.disciplina
      .update({ where: { id }, data: { [field === "capa_url" ? "capa_vertical_url" : "capa_vertical_url_light"]: url } })
      .then(() => {})
  );
}

export async function uploadCapaArea(id: string, formData: FormData) {
  await requireAdmin();
  await uploadCapa("capas", `areas/${id}/capa`, formData, (url, field) =>
    prisma.area.update({ where: { id }, data: { [field]: url } }).then(() => {})
  );
}

// Remove a portada de um tema (escuro ou claro): zera o campo e apaga o arquivo do Storage
async function removerCapa(
  basePath: string,
  variant: string,
  limpar: (field: "capa_url" | "capa_url_light") => Promise<unknown>
) {
  const v = variant === "light" ? "light" : "dark";
  await limpar(v === "light" ? "capa_url_light" : "capa_url");
  await removerImagem("capas", `${basePath}-${v}`);
  revalidate();
}

export async function removerCapaCurso(id: string, variant: string) {
  await requireAdmin();
  await removerCapa(`cursos/${id}/capa`, variant, (f) => prisma.curso.update({ where: { id }, data: { [f]: null } }));
}

export async function removerCapaDisciplina(id: string, variant: string) {
  await requireAdmin();
  await removerCapa(`disciplinas/${id}/capa`, variant, (f) => prisma.disciplina.update({ where: { id }, data: { [f]: null } }));
}

export async function removerCapaVerticalDisciplina(id: string, variant: string) {
  await requireAdmin();
  await removerCapa(`disciplinas/${id}/capa-vertical`, variant, (f) =>
    prisma.disciplina.update({ where: { id }, data: { [f === "capa_url" ? "capa_vertical_url" : "capa_vertical_url_light"]: null } })
  );
}

export async function removerCapaArea(id: string, variant: string) {
  await requireAdmin();
  await removerCapa(`areas/${id}/capa`, variant, (f) => prisma.area.update({ where: { id }, data: { [f]: null } }));
}
