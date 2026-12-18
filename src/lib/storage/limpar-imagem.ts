import { caminhosEmUso } from "@/lib/db/imagens-uso";
import { env } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";

// Imagens de questões, opções, capas de quiz e atlas ficam em «quizzes/<id>/<n>.<ext>» e «topicos/<id>/<n>.<ext>» do bucket «capas».
// Quando uma delas é trocada ou apagada no painel, o arquivo antigo precisa sair do Storage, senão fica ocupando espaço sem uso.
const PREFIXO_PUBLICO = `${env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/capas/`;
const PASTAS_DE_CONTEUDO = /^(quizzes|topicos)\//;

export function caminhoDeConteudo(url: string | null | undefined): string | null {
  if (!url || !url.startsWith(PREFIXO_PUBLICO)) return null;
  const caminho = decodeURIComponent(url.slice(PREFIXO_PUBLICO.length).split("?")[0]);
  return PASTAS_DE_CONTEUDO.test(caminho) ? caminho : null;
}

// Chamar DEPOIS de gravar a troca ou a exclusão no banco. Só apaga o que nenhuma outra imagem usa; uma falha aqui
// deixa só um arquivo sem uso, nunca desfaz a ação do admin. URLs de outros sites ou de outras pastas são ignoradas.
export async function apagarImagensSemUso(urls: (string | null | undefined)[]): Promise<void> {
  try {
    const caminhos = [...new Set(urls.map(caminhoDeConteudo).filter((c): c is string => !!c))];
    if (caminhos.length === 0) return;
    const emUso = await caminhosEmUso(caminhos);
    const semUso = caminhos.filter((c) => !emUso.has(c));
    if (semUso.length > 0) await createAdminClient().storage.from("capas").remove(semUso);
  } catch {
    // arquivo sem uso fica no Storage; não interrompe a ação
  }
}
