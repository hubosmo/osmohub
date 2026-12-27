"use server";

import { createAuthClient } from "@/lib/supabase/server";
import { ehLimiteDeTentativas, MENSAGEM_MUITAS_TENTATIVAS } from "@/lib/auth/acesso-auth";
import { aplicarSessaoUnica } from "@/lib/auth/sessao-unica";
import { gravarMarcaDeRecuperacao } from "@/lib/auth/marca-recuperacao";
import { actualizarNombre, sincronizarUsuario } from "@/lib/db/users";
import { nombreDelAcceso } from "@/lib/db/accesos";
import { safeInternalPath } from "@/lib/safe-redirect";
import { destinoDoEnlace } from "./destinos";

// Ação pública: a credencial é o próprio `token_hash` do e-mail, de uso único (ADR 0039).
// Devolve para onde o navegador deve ir; o destino sai do tipo do link, nunca do cliente.
export async function confirmarEnlaceAction(tokenHash: string, tipo: string): Promise<{ destino: string } | { error: string }> {
  const enlace = destinoDoEnlace(tipo);
  if (enlace && tokenHash) {
    const supabase = await createAuthClient();
    const { data, error } = await supabase.auth.verifyOtp({ type: enlace.tipo, token_hash: tokenHash });
    if (!error) {
      if (data.session) {
        const { user, access_token } = data.session;
        // Perfil garantido já na ativação (o convidado aparece «Con cuenta» em «Accesos»)
        if (user.email) {
          const proprio = (user.user_metadata?.nombre ?? user.user_metadata?.full_name) as string | undefined;
          // Conta sem nome (criada antes de o admin o informar): usa o do acesso, sem trocar o que o aluno escolheu
          const doAcesso = proprio ? null : await nombreDelAcceso(user.email).catch(() => null);
          if (doAcesso) {
            await supabase.auth.updateUser({ data: { full_name: doAcesso } });
            // O app lê o nome de dentro do token: pede um novo para aparecer já
            await supabase.auth.refreshSession();
          }
          await sincronizarUsuario({ id: user.id, email: user.email, nome: proprio ?? doAcesso ?? user.email.split("@")[0] });
          if (doAcesso) await actualizarNombre(user.id, doAcesso);
        }
        await aplicarSessaoUnica(user, access_token);
        // Sem a marca, `/redefinir-senha` recusa o link como vencido (ADR 0046): recuperação de senha e convite
        if (enlace.destino === "/redefinir-senha") await gravarMarcaDeRecuperacao(user.id);

        // Cadastro feito a partir de uma página (o Planes com o plano da página inicial): volta para lá, uma vez só
        const inicial = user.user_metadata?.destino_inicial;
        if (enlace.destino === "/dashboard" && typeof inicial === "string") {
          await supabase.auth.updateUser({ data: { destino_inicial: null } }).catch(() => null);
          const seguro = safeInternalPath(inicial, "");
          if (seguro) return { destino: seguro };
        }
      }
      return { destino: enlace.destino };
    }
    console.error("[auth/confirm] verifyOtp:", error.code ?? error.name, error.message);
    // Limite de tentativas não gasta o link: a pessoa fica na página e tenta de novo
    if (ehLimiteDeTentativas(error)) return { error: MENSAGEM_MUITAS_TENTATIVAS };
  }

  // Link vencido, já usado ou incompleto
  return { destino: tipo === "recovery" ? "/recuperar-senha?erro=enlace" : "/login?error=auth_callback_failed" };
}
