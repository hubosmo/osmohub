import { cache } from "react";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import type { JwtPayload, User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { sincronizarUsuario } from "@/lib/db/users";
import { medir } from "@/lib/perf-log";

// Usuário da requisição a partir do token, conferido localmente com `getClaims` (assinatura ES256, sem ir ao Supabase).
// Uma vez por requisição (`cache`). A confirmação na rede de que a sessão ainda existe (ADR 0036) fica no proxy, no
// máximo 1x por minuto (ADR 0038); server actions de admin continuam confirmando na rede (`requireAdmin`).
// `encerrada`: havia cookie de sessão e ele não vale mais (outro login ou troca de senha).
export const getEstadoDaSessao = cache(async (): Promise<{ user: User | null; encerrada: boolean }> => {
  try {
    const supabase = await createClient();
    const { data } = await medir("sessao: auth.getClaims", () => supabase.auth.getClaims());
    const user = usuarioDoToken(data?.claims);
    if (user) return { user, encerrada: false };
    const tinhaCookie = (await cookies()).getAll().some((c) => c.name.startsWith("sb-") && c.name.includes("-auth-token"));
    return { user: null, encerrada: tinhaCookie };
  } catch {
    return { user: null, encerrada: false };
  }
});

// Monta o `User` com o que vem no token. O app só lê id, email, user_metadata e app_metadata. `email_confirmed_at`
// não vem no token: fica vazio, e o único uso (o plano B de `isAdminUser` com o banco fora do ar) então nega o acesso.
function usuarioDoToken(claims: JwtPayload | undefined): User | null {
  if (!claims?.sub || typeof claims.sub !== "string") return null;
  return {
    id: claims.sub,
    aud: typeof claims.aud === "string" ? claims.aud : "authenticated",
    role: typeof claims.role === "string" ? claims.role : undefined,
    email: typeof claims.email === "string" ? claims.email : undefined,
    phone: typeof claims.phone === "string" ? claims.phone : undefined,
    app_metadata: (claims.app_metadata ?? {}) as User["app_metadata"],
    user_metadata: (claims.user_metadata ?? {}) as User["user_metadata"],
    is_anonymous: claims.is_anonymous === true,
    created_at: "",
  };
}

// Usuário da sessão atual, ou null.
export const getSessionUser = cache(async (): Promise<User | null> => (await getEstadoDaSessao()).user);

// Para os layouts das áreas protegidas: sem token válido, manda ao login (com o aviso, quando a sessão foi encerrada).
// Normalmente o proxy já fez isso antes; aqui é a segunda barreira. ADR 0038.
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
