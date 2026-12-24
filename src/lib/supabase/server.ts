import { createServerClient } from "@supabase/ssr";
import { cookies, headers } from "next/headers";
import { acessoAuth } from "@/lib/auth/acesso-auth";

// Só para `supabase.auth.*` (login, cadastro, e-mails): repassa o IP do aluno para o limite de tentativas valer
// por pessoa. Nunca usar para dados ou Storage, porque pode usar a chave secreta (lib/auth/acesso-auth.ts).
export async function createAuthClient() {
  return criar(acessoAuth(await headers()));
}

export async function createClient() {
  return criar({ chave: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, headers: {} });
}

async function criar(acesso: ReturnType<typeof acessoAuth>) {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    acesso.chave,
    {
      global: { headers: acesso.headers },
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Ignorado em Server Components (apenas Server Actions/Route Handlers podem setar cookies)
          }
        },
      },
    }
  );
}
