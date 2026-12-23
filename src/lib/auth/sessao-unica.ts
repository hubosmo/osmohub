import type { User } from "@supabase/supabase-js";
import { isAdminUser } from "@/lib/auth/admin";
import { encerrarOutrasSessoes } from "@/lib/db/sessoes";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// O id da sessão vem no token de acesso que o próprio Supabase acabou de entregar (claim `session_id`)
export function idDaSessao(accessToken: string): string | null {
  try {
    const carga = JSON.parse(Buffer.from(accessToken.split(".")[1] ?? "", "base64url").toString("utf8")) as { session_id?: unknown };
    return typeof carga.session_id === "string" && UUID.test(carga.session_id) ? carga.session_id : null;
  } catch {
    return null;
  }
}

// Um aparelho por conta (ADR 0036): ao entrar, encerra as outras sessões do aluno. O ADMIN fica de fora, para o time
// testar em mais de um navegador. Se algo falhar o login segue (só registra), para um erro aqui não trancar ninguém.
export async function aplicarSessaoUnica(user: User, accessToken: string): Promise<void> {
  try {
    if (await isAdminUser(user)) return;
    const sessaoId = idDaSessao(accessToken);
    if (!sessaoId) return;
    await encerrarOutrasSessoes(user.id, sessaoId);
  } catch (e) {
    console.error("[aplicarSessaoUnica]", e instanceof Error ? e.message : e);
  }
}
