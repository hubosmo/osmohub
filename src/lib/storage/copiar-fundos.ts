import { createAdminClient } from "@/lib/supabase/admin";
import { env } from "@/lib/env";
import { removerImagem } from "@/lib/storage/upload-imagem";
import { FUNDOS, type DadosFundo, type VarianteFundo } from "@/lib/fundos";

const PREFIXO_PUBLICO = `${env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/capas/`;

// Copia os fundos de uma matéria para outra: os arquivos são copiados para a pasta da matéria de destino, então as duas
// ficam independentes (trocar ou apagar os fundos de uma não mexe na outra). Substitui os fundos que o destino tinha.
// Devolve os campos a gravar na área de destino e quantas imagens não puderam ser copiadas.
export async function copiarFundosDaArea(
  origem: DadosFundo,
  destinoId: string,
): Promise<{ dados: DadosFundo; falhas: number }> {
  const storage = createAdminClient().storage.from("capas");
  const dados: DadosFundo = { fundo_url: null, fundo_url_light: null, fundo_mobile_url: null, fundo_mobile_url_light: null, fundo_desfoque: origem.fundo_desfoque };
  let falhas = 0;

  for (const variante of Object.keys(FUNDOS) as VarianteFundo[]) {
    const { campo, arquivo } = FUNDOS[variante];
    const destinoSemExtensao = `areas/${destinoId}/${arquivo}`;
    // Tira o que o destino tinha nessa variante (em qualquer extensão) antes de copiar, senão a cópia recusa sobrescrever
    await removerImagem("capas", destinoSemExtensao);

    const url = origem[campo];
    if (!url) continue;
    if (!url.startsWith(PREFIXO_PUBLICO)) {
      falhas++;
      continue;
    }
    const caminhoOrigem = decodeURIComponent(url.slice(PREFIXO_PUBLICO.length).split("?")[0]);
    const extensao = caminhoOrigem.split(".").pop() ?? "webp";
    const caminhoDestino = `${destinoSemExtensao}.${extensao}`;
    const { error } = await storage.copy(caminhoOrigem, caminhoDestino);
    if (error) {
      falhas++;
      continue;
    }
    // `?v=` muda a cada cópia, para o navegador e o CDN não ficarem com a imagem anterior
    dados[campo] = `${storage.getPublicUrl(caminhoDestino).data.publicUrl}?v=${Date.now()}`;
  }
  return { dados, falhas };
}
