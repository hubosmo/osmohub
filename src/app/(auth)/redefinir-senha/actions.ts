"use server";

import { cookies } from "next/headers";
import { createAuthClient } from "@/lib/supabase/server";
import { COOKIE_RECUPERACAO, marcaDeRecuperacaoVale } from "@/lib/auth/marca-recuperacao";
import { ehLimiteDeTentativas, MENSAGEM_MUITAS_TENTATIVAS } from "@/lib/auth/acesso-auth";

interface Resultado {
  error?: string;
}

// Grava a senha nova do usuário da sessão aberta pelo link do e-mail (nunca um id vindo do cliente).
export async function redefinirSenhaAction(senha: string): Promise<Resultado> {
  if (senha.length < 6) return { error: "La contraseña debe tener al menos 6 caracteres." };

  const supabase = await createAuthClient();
  const { data } = await supabase.auth.getUser();
  const jar = await cookies();
  if (!data.user || !marcaDeRecuperacaoVale(jar.get(COOKIE_RECUPERACAO)?.value, data.user.id)) {
    return { error: "El enlace expiró o ya fue usado. Pide uno nuevo para cambiar tu contraseña." };
  }

  const { error } = await supabase.auth.updateUser({ password: senha });
  if (error) {
    if (ehLimiteDeTentativas(error)) return { error: MENSAGEM_MUITAS_TENTATIVAS };
    if (/different from the old|same as the old|same_password/i.test(error.message + (error.code ?? ""))) {
      return { error: "La nueva contraseña debe ser diferente de la anterior." };
    }
    if (/Password should be|weak_password/i.test(error.message + (error.code ?? ""))) {
      return { error: "La contraseña es muy débil. Usa al menos 6 caracteres." };
    }
    console.error("[redefinirSenhaAction]", error.message);
    return { error: "No pudimos cambiar la contraseña. Intenta nuevamente." };
  }
  jar.delete(COOKIE_RECUPERACAO);
  // Quem trocou a senha (talvez porque a conta foi invadida) não deve deixar outros aparelhos logados (ADR 0036)
  try {
    await supabase.auth.signOut({ scope: "others" });
  } catch (e) {
    console.error("[redefinirSenhaAction] signOut others", e instanceof Error ? e.message : e);
  }
  return {};
}
