"use server";

import { origemDoSite } from "@/lib/auth/origem";
import { createAuthClient } from "@/lib/supabase/server";
import { conferirCaptcha } from "@/lib/auth/captcha";
import { ehLimiteDeTentativas, MENSAGEM_MUITAS_TENTATIVAS } from "@/lib/auth/acesso-auth";
import { sincronizarUsuario } from "@/lib/db/users";
import { bloqueioLigado } from "@/lib/auth/acceso-contenido";
import { esCorreoDesechable } from "@/lib/prueba";
import { safeInternalPath } from "@/lib/safe-redirect";

interface SignUpResult {
  error?: string;
}

export async function signUpAction(
  name: string,
  email: string,
  password: string,
  captcha = "",
  // Para onde ir depois de confirmar o e-mail (o Planes com o plano da página inicial)
  destino = ""
): Promise<SignUpResult> {
  if (bloqueioLigado() && esCorreoDesechable(email)) return { error: "Usa tu correo personal: no aceptamos correos temporales." };

  const verificacao = await conferirCaptcha(captcha);
  if (verificacao.error) return { error: verificacao.error };

  const supabase = await createAuthClient();
  const origem = await origemDoSite();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // O destino fica na conta, não no navegador: o link do e-mail pode ser aberto em outro aparelho (ADR 0051)
      data: { full_name: name, ...(safeInternalPath(destino, "") ? { destino_inicial: safeInternalPath(destino, "") } : {}) },
      captchaToken: verificacao.captchaToken,
      emailRedirectTo: `${origem}/auth/callback`,
    },
  });

  if (error) {
    if (ehLimiteDeTentativas(error)) return { error: MENSAGEM_MUITAS_TENTATIVAS };
    if (error.message.includes("already registered") || error.message.includes("already exists")) {
      return { error: "Ya existe una cuenta con este correo. Intenta iniciar sesión." };
    }
    if (error.message.includes("Password should be")) {
      return { error: "La contraseña debe tener al menos 6 caracteres." };
    }
    return { error: "Ocurrió un error al crear la cuenta. Intenta nuevamente." };
  }

  // Se falhar, a linha em users é criada no primeiro login
  if (data.user) {
    await sincronizarUsuario({
      id: data.user.id,
      email: data.user.email!,
      nome: name.trim() || email.split("@")[0],
    });
  }

  return {};
}

// Reenvia o e-mail de confirmação do cadastro (tela "Revisa tu correo")
export async function reenviarConfirmacaoAction(email: string, captcha = ""): Promise<SignUpResult> {
  const limpo = email.trim().toLowerCase();
  if (!limpo) return { error: "No encontramos el correo. Vuelve al registro." };
  const verificacao = await conferirCaptcha(captcha);
  if (verificacao.error) return { error: verificacao.error };
  const supabase = await createAuthClient();
  const origem = await origemDoSite();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: limpo,
    options: { emailRedirectTo: `${origem}/auth/callback`, captchaToken: verificacao.captchaToken },
  });
  if (error) {
    if (error.code === "over_request_rate_limit") return { error: MENSAGEM_MUITAS_TENTATIVAS };
    if (ehLimiteDeTentativas(error)) {
      return { error: "Ya reenviamos el correo hace poco. Espera un minuto e intenta de nuevo." };
    }
    console.error("[reenviarConfirmacaoAction]", error.message);
    return { error: "No pudimos reenviar el correo. Intenta nuevamente en unos minutos." };
  }
  return {};
}
