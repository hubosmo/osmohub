"use server";

import { createAuthClient } from "@/lib/supabase/server";
import { conferirCaptcha } from "@/lib/auth/captcha";
import { ehLimiteDeTentativas, MENSAGEM_MUITAS_TENTATIVAS } from "@/lib/auth/acesso-auth";
import { sincronizarUsuario } from "@/lib/db/users";
import { aplicarSessaoUnica } from "@/lib/auth/sessao-unica";

interface LoginResult {
  error?: string;
}

export async function loginAction(email: string, password: string, captcha = ""): Promise<LoginResult> {
  const verificacao = await conferirCaptcha(captcha);
  if (verificacao.error) return { error: verificacao.error };

  let supabase;
  try {
    supabase = await createAuthClient();
  } catch {
    return { error: "Error de configuración del servidor. Contacta al soporte." };
  }

  let data: Awaited<ReturnType<typeof supabase.auth.signInWithPassword>>["data"];
  try {
    const result = await supabase.auth.signInWithPassword({ email, password, options: { captchaToken: verificacao.captchaToken } });
    if (result.error) {
      if (ehLimiteDeTentativas(result.error)) return { error: MENSAGEM_MUITAS_TENTATIVAS };
      const msg = result.error.message;
      if (msg.includes("Invalid login credentials") || msg.includes("invalid_credentials")) {
        return { error: "Correo o contraseña incorrectos." };
      }
      if (msg.includes("Email not confirmed")) {
        return { error: "Debes confirmar tu correo antes de iniciar sesión." };
      }
      return { error: "Ocurrió un error al iniciar sesión. Intenta nuevamente." };
    }
    data = result.data;
  } catch {
    return { error: "No se pudo conectar con el servidor de autenticación. Intenta nuevamente." };
  }

  if (data.user) {
    await sincronizarUsuario({
      id: data.user.id,
      email: data.user.email!,
      nome: (data.user.user_metadata?.full_name as string | undefined) ?? email.split("@")[0],
    });
  }

  if (data.user && data.session) await aplicarSessaoUnica(data.user, data.session.access_token);

  return {};
}
