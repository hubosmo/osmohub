import { createClient } from "@/lib/supabase/server";
import { aplicarSessaoUnica } from "@/lib/auth/sessao-unica";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";

// Links dos e-mails de autenticação (ADR 0039). Ao contrário do /auth/callback (PKCE), o `token_hash` não depende de
// um cookie do navegador que fez o pedido: o link abre em qualquer aparelho. O destino sai do tipo, nunca da URL.
const DESTINOS: Partial<Record<EmailOtpType, string>> = {
  email: "/dashboard",
  signup: "/dashboard",
  email_change: "/dashboard",
  recovery: "/redefinir-senha",
  invite: "/redefinir-senha", // convidado ainda não tem senha
};

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const tokenHash = searchParams.get("token_hash");
  const tipo = searchParams.get("type") as EmailOtpType | null;
  const destino = tipo && Object.hasOwn(DESTINOS, tipo) ? DESTINOS[tipo] : undefined;

  if (tokenHash && tipo && destino) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.verifyOtp({ type: tipo, token_hash: tokenHash });
    if (!error) {
      if (data.session) await aplicarSessaoUnica(data.session.user, data.session.access_token);
      return NextResponse.redirect(`${origin}${destino}`);
    }
    console.error("[auth/confirm] verifyOtp:", error.code ?? error.name, error.message);
  }

  // Link vencido, já usado ou incompleto
  if (tipo === "recovery") return NextResponse.redirect(`${origin}/recuperar-senha?erro=enlace`);
  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
