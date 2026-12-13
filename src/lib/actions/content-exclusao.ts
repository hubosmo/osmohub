"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/admin";
import { EXTENSAO_IMAGEM } from "@/lib/storage/upload-imagem";
import { FUNDOS } from "@/lib/fundos";
import { createAdminClient } from "@/lib/supabase/admin";
import { excluirConteudo, resumoExclusao, type NivelConteudo, type ResumoExclusao } from "@/lib/db/exclusao-conteudo";

// Exclusão de curso / disciplina / área / tópico com tudo o que está abaixo (ver lib/db/exclusao-conteudo.ts).
// O modal pede o resumo, mostra o que vai junto e, se houver conteúdo, exige digitar o nome do item.

const NIVEIS: NivelConteudo[] = ["curso", "disciplina", "area", "topico"];

function revalidate() {
  revalidatePath("/admin/content");
  revalidatePath("/cursos", "layout");
}

// Arquivos de imagem que um item pode ter na pasta dele (só cursos e áreas têm fundos; pedir a remoção dos outros não faz mal)
const ARQUIVOS = ["capa-dark", "capa-light", "capa-vertical-dark", "capa-vertical-light", ...Object.values(FUNDOS).map((f) => f.arquivo)];

export async function resumoExclusaoAction(nivel: NivelConteudo, id: string): Promise<ResumoExclusao | null> {
  await requireAdmin();
  if (!NIVEIS.includes(nivel)) return null;
  return resumoExclusao(nivel, id);
}

export async function excluirConteudoAction(
  nivel: NivelConteudo,
  id: string,
  nomeDigitado: string,
): Promise<{ ok: true; destino: string } | { ok: false; erro: string }> {
  await requireAdmin();
  if (!NIVEIS.includes(nivel)) return { ok: false, erro: "Elemento no válido." };

  // A confirmação pelo nome é conferida também aqui, não só no modal
  const resumo = await resumoExclusao(nivel, id);
  if (!resumo) return { ok: false, erro: "Este elemento ya no existe." };
  if (!resumo.vazio && nomeDigitado.trim() !== resumo.nome.trim()) {
    return { ok: false, erro: "El nombre no coincide." };
  }

  let resultado: Awaited<ReturnType<typeof excluirConteudo>>;
  try {
    resultado = await excluirConteudo(nivel, id);
  } catch {
    return { ok: false, erro: "No se pudo eliminar. Intenta de nuevo." };
  }
  if (!resultado) return { ok: false, erro: "Este elemento ya no existe." };

  // Capas no Storage (cursos/<id>/capa-dark.webp etc.). Os dados já foram apagados: falha aqui só deixa arquivo
  // órfão, não volta atrás. As imagens do atlas ficam, porque questões de quiz podem usar a mesma URL.
  const caminhos = resultado.capas.flatMap(({ pasta, ids }) =>
    ids.flatMap((i) => ARQUIVOS.flatMap((a) => Object.values(EXTENSAO_IMAGEM).map((e) => `${pasta}/${i}/${a}.${e}`))),
  );
  if (caminhos.length > 0) {
    await createAdminClient().storage.from("capas").remove(caminhos).catch(() => undefined);
  }

  revalidate();
  return { ok: true, destino: resultado.destino };
}
