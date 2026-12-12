import { createAdminClient } from "@/lib/supabase/admin";

// Envio de imagem de conteúdo (capas e fundos) para o Storage. Usado só pelas server actions, depois de requireAdmin.
export const EXTENSAO_IMAGEM: Record<string, string> = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png" };

// Grava em `<caminhoSemExtensao>.<ext>` e devolve a URL pública
export async function enviarImagem(bucket: string, caminhoSemExtensao: string, file: File): Promise<string> {
  const ext = EXTENSAO_IMAGEM[file.type];
  if (!ext) throw new Error("Formato de imagen no admitido (usa JPG, PNG o WebP)");
  const fullPath = `${caminhoSemExtensao}.${ext}`;

  const supabase = createAdminClient();
  const { error } = await supabase.storage
    .from(bucket)
    .upload(fullPath, await file.arrayBuffer(), { contentType: file.type, upsert: true });
  if (error) throw new Error(`Storage upload failed: ${error.message}`);

  // A imagem anterior pode estar em outra extensão (ex.: .jpg de antes do WebP): apaga para não deixar arquivo órfão
  await removerImagem(bucket, caminhoSemExtensao, ext);

  // `?v=` muda a cada envio: o mesmo caminho com conteúdo novo não fica preso no cache do navegador e do CDN
  const { data } = supabase.storage.from(bucket).getPublicUrl(fullPath);
  return `${data.publicUrl}?v=${Date.now()}`;
}

export async function removerImagem(bucket: string, caminhoSemExtensao: string, manter?: string): Promise<void> {
  const caminhos = Object.values(EXTENSAO_IMAGEM).filter((e) => e !== manter).map((e) => `${caminhoSemExtensao}.${e}`);
  await createAdminClient().storage.from(bucket).remove(caminhos);
}
