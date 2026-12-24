import { createAuthClient } from "@/lib/supabase/server";
import { safeInternalPath } from "@/lib/safe-redirect";
import { aplicarSessaoUnica } from "@/lib/auth/sessao-unica";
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
      if (data.session) await aplicarSessaoUnica(data.session.user, data.session.access_token);
      return NextResponse.redirect(`${origin}${next}`);
    }
    // Sem o motivo no log não dá para saber se foi link usado, vencido ou aberto em outro navegador
    console.error("[auth/callback] exchangeCodeForSession:", error.code ?? error.name, error.message);
  }

  // Link de redefinição de senha vencido ou já usado: volta para pedir outro, com o aviso
  if (next === "/redefinir-senha") {
    return NextResponse.redirect(`${origin}/recuperar-senha?erro=enlace`);
  }
  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
