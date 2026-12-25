"use server";

import { createAuthClient } from "@/lib/supabase/server";
import { conferirCaptcha } from "@/lib/auth/captcha";
import { ehLimiteDeTentativas, MENSAGEM_MUITAS_TENTATIVAS } from "@/lib/auth/acesso-auth";
import { sincronizarUsuario } from "@/lib/db/users";
import { aplicarSessaoUnica } from "@/lib/auth/sessao-unica";
import { iniciarTentativaDeLogin } from "@/lib/auth/limite-login";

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

  const tentativa = await iniciarTentativaDeLogin(email);
  if (tentativa.bloqueada) return { error: tentativa.bloqueada };

  let data: Awaited<ReturnType<typeof supabase.auth.signInWithPassword>>["data"];
  try {
    const result = await supabase.auth.signInWithPassword({ email, password, options: { captchaToken: verificacao.captchaToken } });
    if (result.error) {
      const msg = result.error.message;
      if (msg.includes("Invalid login credentials") || msg.includes("invalid_credentials")) {
        return { error: tentativa.ultima ?? "Correo o contraseña incorrectos." };
      }
      // Daqui para baixo a senha não foi recusada: a tentativa não conta
      await tentativa.devolver();
      if (ehLimiteDeTentativas(result.error)) return { error: MENSAGEM_MUITAS_TENTATIVAS };
      if (msg.includes("Email not confirmed")) {
        return { error: "Debes confirmar tu correo antes de iniciar sesión." };
      }
      return { error: "Ocurrió un error al iniciar sesión. Intenta nuevamente." };
    }
    data = result.data;
  } catch {
    await tentativa.devolver();
    return { error: "No se pudo conectar con el servidor de autenticación. Intenta nuevamente." };
  }

  await tentativa.acertou();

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
