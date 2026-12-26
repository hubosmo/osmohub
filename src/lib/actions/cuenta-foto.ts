"use server";

import { revalidatePath } from "next/cache";
import { createAuthClient } from "@/lib/supabase/server";
import { actualizarFoto } from "@/lib/db/users";
import { enviarImagem, removerImagem } from "@/lib/storage/upload-imagem";

// Foto de perfil do usuário da sessão (ADR 0046). O navegador já manda recortada e leve; aqui só se confere.
const MAXIMO_BYTES = 150 * 1024;
const caminho = (userId: string) => `avatares/${userId}`;

// Os primeiros bytes têm de ser mesmo de WebP ou JPEG: o tipo declarado pelo navegador não basta
async function ehImagem(file: File): Promise<boolean> {
  const b = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (file.type === "image/jpeg") return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
  if (file.type === "image/webp") return String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP";
  return false;
}

async function gravar(foto: File | null): Promise<{ error?: string }> {
  const supabase = await createAuthClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { error: "Tu sesión terminó. Vuelve a iniciar sesión." };

  try {
    // Um arquivo por usuário: a foto nova substitui a anterior, sem acumular no Storage
    const url = foto ? await enviarImagem("capas", caminho(data.user.id), foto) : null;
    if (!foto) await removerImagem("capas", caminho(data.user.id));
    const { error } = await supabase.auth.updateUser({ data: { foto: url } });
    if (error) throw new Error(error.message);
    await supabase.auth.refreshSession();
    await actualizarFoto(data.user.id, url);
  } catch (e) {
    console.error("[cuenta-foto]", e instanceof Error ? e.message : e);
    return { error: "No pudimos guardar tu foto. Intenta de nuevo." };
  }
  revalidatePath("/", "layout");
  return {};
}

export async function subirFotoAction(formData: FormData): Promise<{ error?: string }> {
  const file = formData.get("foto");
  if (!(file instanceof File) || file.size === 0 || file.size > MAXIMO_BYTES || !(await ehImagem(file))) {
    return { error: "No pudimos usar esa imagen. Prueba con otra (JPG o PNG)." };
  }
  return gravar(file);
}

export async function quitarFotoAction(): Promise<{ error?: string }> {
  return gravar(null);
}
