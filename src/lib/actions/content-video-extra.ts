"use server";

import { prisma } from "@/lib/db/prisma";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/admin";
import { fetchBunnyDuration, parseBunnyUrl } from "@/lib/video/bunny";
import { ehTipoVideoExtra, rotuloDoVideoExtra } from "@/lib/video/tipos-extra";

function s(v: FormDataEntryValue | null) {
  return String(v ?? "").trim();
}

function revalidate() {
  revalidatePath("/admin/content");
  revalidatePath("/cursos", "layout");
}

// Guarda (cria ou atualiza) o vídeo complementar do tema: clase animada, refuerzo. Um de cada tipo por tema.
export async function salvarVideoExtra(topicoId: string, formData: FormData) {
  await requireAdmin();
  const tipo = s(formData.get("tipo"));
  if (!ehTipoVideoExtra(tipo)) throw new Error("Tipo de video no válido.");
  const youtube_url = s(formData.get("youtube_url")) || null;
  const titulo = s(formData.get("titulo")) || rotuloDoVideoExtra(tipo);
  const descricao = s(formData.get("descricao")) || null;
  const legenda = s(formData.get("legenda")) || null;
  const durRaw = parseInt(s(formData.get("duracao_seg")));
  let duracao_seg = isNaN(durRaw) || durRaw <= 0 ? null : durRaw;
  // Vídeo do Bunny sem duração digitada: busca na API do Bunny
  const bunny = parseBunnyUrl(youtube_url);
  if (bunny && duracao_seg === null) duracao_seg = await fetchBunnyDuration(bunny.libraryId, bunny.videoId);
  await prisma.videoExtra.upsert({
    where: { topico_id_tipo: { topico_id: topicoId, tipo } },
    create: { topico_id: topicoId, tipo, titulo, youtube_url, descricao, legenda, duracao_seg },
    update: { titulo, youtube_url, descricao, legenda, duracao_seg },
  });
  revalidate();
}

export async function removerVideoExtra(topicoId: string, tipo: string) {
  await requireAdmin();
  await prisma.videoExtra.deleteMany({ where: { topico_id: topicoId, tipo } });
  revalidate();
}
