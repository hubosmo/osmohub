"use server";

import { createAuthClient } from "@/lib/supabase/server";
import { ehLimiteDeTentativas, MENSAGEM_MUITAS_TENTATIVAS } from "@/lib/auth/acesso-auth";
import { recusarSenhaAtual } from "@/lib/auth/recusar-senha";

// Aviso no próprio campo, antes de escrever a nova. A troca confere de novo no servidor.
export async function comprobarContrasenaAction(actual: string): Promise<{ error?: string }> {
  if (typeof actual !== "string" || !actual) return { error: "Escribe tu contraseña actual." };
  const supabase = await createAuthClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user?.email) return { error: "Tu sesión terminó. Vuelve a iniciar sesión." };
  const recusa = await recusarSenhaAtual(data.user.email, actual);
  return recusa ? { error: recusa } : {};
}

// Troca de senha em «Mi cuenta»: só com a senha atual (ADR 0046). Conta no mesmo limite do login (ADR 0044).
export async function cambiarContrasenaAction(actual: string, nueva: string): Promise<{ error?: string }> {
  if (typeof actual !== "string" || typeof nueva !== "string" || !actual) return { error: "Escribe tu contraseña actual." };
  if (nueva.length < 6) return { error: "La nueva contraseña debe tener al menos 6 caracteres." };
  if (nueva === actual) return { error: "La nueva contraseña debe ser diferente de la actual." };

  const supabase = await createAuthClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user?.email) return { error: "Tu sesión terminó. Vuelve a iniciar sesión." };

  const recusa = await recusarSenhaAtual(data.user.email, actual);
  if (recusa) return { error: recusa };

  // `current_password`: o Supabase também confere, se a opção estiver ligada no painel
  const { error } = await supabase.auth.updateUser({ password: nueva, current_password: actual });
  if (error) {
    if (ehLimiteDeTentativas(error)) return { error: MENSAGEM_MUITAS_TENTATIVAS };
    if (/weak_password|Password should be/i.test(error.message + (error.code ?? ""))) return { error: "La contraseña es muy débil. Usa al menos 6 caracteres." };
    console.error("[cambiarContrasenaAction]", error.code ?? error.message);
    return { error: "No pudimos cambiar la contraseña. Intenta de nuevo." };
  }
  // Os outros aparelhos saem (ADR 0036)
  await supabase.auth.signOut({ scope: "others" }).catch((e: unknown) => console.error("[cambiarContrasenaAction] signOut", e));
  return {};
}
