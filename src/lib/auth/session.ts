import { cache } from "react";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { sincronizarUsuario } from "@/lib/db/users";
import { medir } from "@/lib/perf-log";

// Sessão validada no Supabase Auth (rede), uma vez por requisição (`cache`). `encerrada`: a sessão deixou de existir
// no servidor (outro login ou troca de senha, ADR 0036).
export const getEstadoDaSessao = cache(async (): Promise<{ user: User | null; encerrada: boolean }> => {
  try {
    const supabase = await createClient();
    const { data, error } = await medir("sessao: auth.getUser", () => supabase.auth.getUser());
    // Recusa do Supabase (4xx) com um token presente = sessão encerrada no servidor; sem token, só não há sessão
    const recusada = !!error?.status && error.status >= 400 && error.status < 500 && error.status !== 429 && error.name !== "AuthSessionMissingError";
    return { user: data.user, encerrada: !data.user && recusada };
  } catch {
    return { user: null, encerrada: false };
  }
});

// Usuário da sessão atual, ou null.
export const getSessionUser = cache(async (): Promise<User | null> => (await getEstadoDaSessao()).user);

// Para os layouts das áreas protegidas: o proxy só confere a assinatura do token (sem rede); aqui a sessão é
// confirmada no Supabase e, se não existir mais, o aluno vai ao login (com o aviso, quando foi encerrada). ADR 0038.
export async function exigirSessao(): Promise<User> {
  const { user, encerrada } = await getEstadoDaSessao();
  if (!user) redirect(encerrada ? "/login?motivo=sesion-cerrada" : "/login");
  return user;
}

// Usuário da sessão com a linha em users garantida. Para actions do aluno que gravam algo ligado ao usuário por chave estrangeira.
export async function getUsuarioSincronizado(): Promise<User | null> {
  const user = await getSessionUser();
  if (!user?.email) return null;
  await sincronizarUsuario({
    id: user.id,
    email: user.email,
    nome: (user.user_metadata?.full_name as string | undefined) ?? user.email.split("@")[0],
  });
  return user;
}
