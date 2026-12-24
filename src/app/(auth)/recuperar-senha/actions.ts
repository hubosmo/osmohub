"use server";

import { createAuthClient } from "@/lib/supabase/server";
import { conferirCaptcha } from "@/lib/auth/captcha";
import { ehLimiteDeTentativas, MENSAGEM_MUITAS_TENTATIVAS } from "@/lib/auth/acesso-auth";
import { origemDoSite } from "@/lib/auth/origem";

interface Resultado {
  error?: string;
}

// Envia o e-mail com o link para criar uma senha nova. O link passa pelo /auth/callback (troca o código
// por uma sessão) e cai em /redefinir-senha. Não diz se o e-mail tem conta: a resposta é a mesma nos dois casos.
export async function solicitarRecuperacaoAction(email: string, captcha = ""): Promise<Resultado> {
  const limpo = email.trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(limpo)) return { error: "Ingresa un correo electrónico válido." };

  const verificacao = await conferirCaptcha(captcha);
  if (verificacao.error) return { error: verificacao.error };

  const supabase = await createAuthClient();
  const origem = await origemDoSite();
  const { error } = await supabase.auth.resetPasswordForEmail(limpo, {
    redirectTo: `${origem}/auth/callback?next=/redefinir-senha`,
    captchaToken: verificacao.captchaToken,
  });

  if (error) {
    if (error.code === "over_request_rate_limit") return { error: MENSAGEM_MUITAS_TENTATIVAS };
    if (ehLimiteDeTentativas(error)) {
      return { error: "Ya enviamos un enlace hace poco. Espera un minuto antes de pedir otro." };
    }
    console.error("[solicitarRecuperacaoAction]", error.message);
    return { error: "No pudimos enviar el correo. Intenta nuevamente en unos minutos." };
  }
  return {};
}
