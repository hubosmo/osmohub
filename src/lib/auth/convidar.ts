import { createAdminClient } from "@/lib/supabase/admin";

export type ResultadoConvite = "enviado" | "ja-tem-conta" | "falhou";

// Convite do Supabase (modelo «Invite user»): o aluno ativa a conta e escolhe a senha em /auth/confirm (ADR 0039).
// Para quem já confirmou a conta não há o que enviar.
export async function convidarAluno(email: string, nome: string | null): Promise<ResultadoConvite> {
  try {
    const { error } = await createAdminClient().auth.admin.inviteUserByEmail(email, nome ? { data: { full_name: nome } } : undefined);
    if (!error) return "enviado";
    if (error.code === "email_exists" || error.code === "user_already_exists") return "ja-tem-conta";
    console.error("[convidarAluno]", error.code ?? error.name, error.message);
  } catch (e) {
    console.error("[convidarAluno]", e instanceof Error ? e.message : e);
  }
  return "falhou";
}

// Para quem já tem conta e volta a receber acesso: e-mail de «criar senha nova» (modelo «Reset password»). A senha
// atual segue valendo até o aluno usar o link. Com a chave do servidor o Supabase não pede CAPTCHA.
export async function enviarNovaSenha(email: string): Promise<boolean> {
  try {
    const { error } = await createAdminClient().auth.resetPasswordForEmail(email);
    if (!error) return true;
    console.error("[enviarNovaSenha]", error.code ?? error.name, error.message);
  } catch (e) {
    console.error("[enviarNovaSenha]", e instanceof Error ? e.message : e);
  }
  return false;
}
