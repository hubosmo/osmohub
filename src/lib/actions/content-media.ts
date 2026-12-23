"use server";

import { prisma } from "@/lib/db/prisma";
import type { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/admin";
import { fetchBunnyInfo, parseBunnyUrl } from "@/lib/video/bunny";

function s(v: FormDataEntryValue | null) {
  return String(v ?? "").trim();
}

function revalidate() {
  revalidatePath("/admin/content");
  revalidatePath("/cursos", "layout");
}

// ─── VIDEO ─────────────────────────────────────────────

export async function upsertVideoContent(topicoId: string, formData: FormData) {
  await requireAdmin();
  const youtube_url = s(formData.get("youtube_url")) || null;
  const titulo = s(formData.get("titulo")) || "Video";
  const descricao = s(formData.get("descricao")) || null;
  const legenda = s(formData.get("legenda")) || null;
  const durRaw = parseInt(s(formData.get("duracao_seg")));
  let duracao_seg = isNaN(durRaw) || durRaw <= 0 ? null : durRaw;
  // Vídeo do Bunny: busca na API a capa enviada com o vídeo e, se a duração não foi digitada, a duração
  const bunny = parseBunnyUrl(youtube_url);
  const info = bunny ? await fetchBunnyInfo(bunny.libraryId, bunny.videoId) : null;
  if (info && duracao_seg === null) duracao_seg = info.duracao;
  // Sem capa nova (outro provedor ou consulta que falhou) a que já estava gravada continua
  const capa = info?.capa ? { thumbnail_url: info.capa } : {};
  await prisma.video.upsert({
    where: { topico_id: topicoId },
    create: { topico_id: topicoId, titulo, youtube_url, descricao, legenda, duracao_seg, ...capa },
    update: { titulo, youtube_url, descricao, legenda, duracao_seg, ...capa },
  });
  revalidate();
}

export async function deletarVideoContent(topicoId: string) {
  await requireAdmin();
  await prisma.video.deleteMany({ where: { topico_id: topicoId } });
  revalidate();
}

// ─── ARTIGO ────────────────────────────────────────────

// Devolve o motivo da falha em vez de lançar: em produção o Next esconde a mensagem de erros lançados
// O conteúdo chega como texto JSON: o objeto do Tiptap pode ter valores que o React não serializa
// e que viram "referências temporárias" no servidor, quebrando o Prisma
export async function salvarArtigo(topicoId: string, conteudoJson: string): Promise<{ ok: true } | { ok: false; erro: string }> {
  await requireAdmin();
  let content: Prisma.InputJsonObject;
  try {
    const parsed: unknown = JSON.parse(conteudoJson);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return { ok: false, erro: "Contenido inválido." };
    content = parsed as Prisma.InputJsonObject;
  } catch {
    return { ok: false, erro: "Contenido inválido." };
  }
  try {
    const topico = await prisma.topico.findUnique({
      where: { id: topicoId },
      select: { titulo: true },
    });
    if (!topico) return { ok: false, erro: "Tema no encontrado." };

    await prisma.artigo.upsert({
      where: { topico_id: topicoId },
      update: { content },
      create: { topico_id: topicoId, titulo: topico.titulo, content },
    });
  } catch (e) {
    console.error("[salvarArtigo]", topicoId, e);
    return { ok: false, erro: e instanceof Error ? e.message.slice(0, 200) : "Error desconocido." };
  }
  revalidate();
  return { ok: true };
}
