"use server";

import { createClient } from "@/lib/supabase/server";

interface Resultado {
  error?: string;
}

// Grava a senha nova do usuário da sessão aberta pelo link do e-mail (nunca um id vindo do cliente).
export async function redefinirSenhaAction(senha: string): Promise<Resultado> {
  if (senha.length < 6) return { error: "La contraseña debe tener al menos 6 caracteres." };

  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    return { error: "El enlace expiró o ya fue usado. Pide uno nuevo para cambiar tu contraseña." };
  }

  const { error } = await supabase.auth.updateUser({ password: senha });
  if (error) {
    if (/different from the old|same as the old|same_password/i.test(error.message + (error.code ?? ""))) {
      return { error: "La nueva contraseña debe ser diferente de la anterior." };
    }
    if (/Password should be|weak_password/i.test(error.message + (error.code ?? ""))) {
      return { error: "La contraseña es muy débil. Usa al menos 6 caracteres." };
    }
    console.error("[redefinirSenhaAction]", error.message);
    return { error: "No pudimos cambiar la contraseña. Intenta nuevamente." };
  }
  return {};
}
