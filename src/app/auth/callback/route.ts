import { createAuthClient } from "@/lib/supabase/server";
import { safeInternalPath } from "@/lib/safe-redirect";
import { aplicarSessaoUnica } from "@/lib/auth/sessao-unica";
import { sincronizarUsuario } from "@/lib/db/users";
import { COOKIE_RECUPERACAO, criarMarcaDeRecuperacao, VALIDADE_RECUPERACAO_SEG } from "@/lib/auth/marca-recuperacao";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = safeInternalPath(searchParams.get("next") ?? undefined, "/dashboard");

  if (code) {
    const supabase = await createAuthClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      if (data.session) {
        const { user, access_token } = data.session;
        // Com o Google a conta pode ter acabado de nascer: garantir o perfil
        if (user.email) {
          const nome = (user.user_metadata?.full_name as string | undefined) ?? user.email.split("@")[0];
          await sincronizarUsuario({ id: user.id, email: user.email, nome });
        }
        await aplicarSessaoUnica(user, access_token);

        // Só quem veio por este link pode criar senha nova sem dizer a atual (ADR 0046)
        const marca = next === "/redefinir-senha" ? criarMarcaDeRecuperacao(user.id) : null;
        if (marca) {
          (await cookies()).set(COOKIE_RECUPERACAO, marca, {
            httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: VALIDADE_RECUPERACAO_SEG,
          });
        }
      }
      return NextResponse.redirect(`${origin}${next}`);
    }
    // Sem o motivo no log não dá para saber se foi link usado, vencido ou aberto em outro navegador
    console.error("[auth/callback] exchangeCodeForSession:", error.code ?? error.name, error.message);
  }

  // Voltou do Google sem sessão (cancelou, ou o provedor recusou)
  if (searchParams.get("origen") === "google") {
    return NextResponse.redirect(`${origin}/login?error=google`);
  }

  // Link de redefinição de senha vencido ou já usado: volta para pedir outro, com o aviso
  if (next === "/redefinir-senha") {
    return NextResponse.redirect(`${origin}/recuperar-senha?erro=enlace`);
  }
  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
