import { createClient } from "@supabase/supabase-js";
import { headers } from "next/headers";
import { acessoAuth } from "@/lib/auth/acesso-auth";

// Confere a senha atual sem mexer na sessão do aluno: entra num cliente descartável, que não grava cookie, e
// encerra só essa sessão. "indisponivel" é falha que não diz nada sobre a senha (rede, limite, CAPTCHA).
export async function conferirSenha(email: string, senha: string): Promise<"certa" | "errada" | "indisponivel"> {
  const acesso = acessoAuth(await headers());
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, acesso.chave, {
    global: { headers: acesso.headers },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  try {
    const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
    if (error) {
      if (error.code === "invalid_credentials" || /invalid login credentials/i.test(error.message)) return "errada";
      console.error("[conferirSenha]", error.code ?? error.message);
      return "indisponivel";
    }
    await supabase.auth.signOut({ scope: "local" });
    return "certa";
  } catch (e) {
    console.error("[conferirSenha]", e instanceof Error ? e.message : e);
    return "indisponivel";
  }
}
