"use server";

import { createAuthClient } from "@/lib/supabase/server";
import { ehLimiteDeTentativas, MENSAGEM_MUITAS_TENTATIVAS } from "@/lib/auth/acesso-auth";
import { aplicarSessaoUnica } from "@/lib/auth/sessao-unica";
import { destinoDoEnlace } from "./destinos";

// Ação pública: a credencial é o próprio `token_hash` do e-mail, de uso único (ADR 0039).
// Devolve para onde o navegador deve ir; o destino sai do tipo do link, nunca do cliente.
export async function confirmarEnlaceAction(tokenHash: string, tipo: string): Promise<{ destino: string } | { error: string }> {
  const enlace = destinoDoEnlace(tipo);
  if (enlace && tokenHash) {
    const supabase = await createAuthClient();
    const { data, error } = await supabase.auth.verifyOtp({ type: enlace.tipo, token_hash: tokenHash });
    if (!error) {
      if (data.session) await aplicarSessaoUnica(data.session.user, data.session.access_token);
      return { destino: enlace.destino };
    }
    console.error("[auth/confirm] verifyOtp:", error.code ?? error.name, error.message);
    // Limite de tentativas não gasta o link: a pessoa fica na página e tenta de novo
    if (ehLimiteDeTentativas(error)) return { error: MENSAGEM_MUITAS_TENTATIVAS };
  }

  // Link vencido, já usado ou incompleto
  return { destino: tipo === "recovery" ? "/recuperar-senha?erro=enlace" : "/login?error=auth_callback_failed" };
}
