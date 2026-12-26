"use server";

import { revalidatePath } from "next/cache";
import { createAuthClient } from "@/lib/supabase/server";
import { actualizarNombre } from "@/lib/db/users";

// Nome para mostrar, do usuário da sessão (nunca um id vindo do cliente). ADR 0045.
export async function guardarNombreAction(nombre: string): Promise<{ error?: string }> {
  const limpio = typeof nombre === "string" ? nombre.replace(/\s+/g, " ").trim() : "";
  if (limpio.length < 2 || limpio.length > 60) return { error: "Escribe un nombre de 2 a 60 caracteres." };

  const supabase = await createAuthClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { error: "Tu sesión terminó. Vuelve a iniciar sesión." };

  const { error } = await supabase.auth.updateUser({ data: { nombre: limpio } });
  if (error) {
    console.error("[guardarNombreAction]", error.message);
    return { error: "No pudimos guardar tu nombre. Intenta de nuevo." };
  }
  // O app lê o nome de dentro do token: pede um novo para a mudança aparecer já
  await supabase.auth.refreshSession();
  await actualizarNombre(data.user.id, limpio);
  revalidatePath("/", "layout");
  return {};
}
