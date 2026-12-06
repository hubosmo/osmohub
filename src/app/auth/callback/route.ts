import { createClient } from "@/lib/supabase/server";
import { safeInternalPath } from "@/lib/safe-redirect";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = safeInternalPath(searchParams.get("next") ?? undefined, "/dashboard");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  // Link de redefinição de senha vencido ou já usado: volta para pedir outro, com o aviso
  if (next === "/redefinir-senha") {
    return NextResponse.redirect(`${origin}/recuperar-senha?erro=enlace`);
  }
  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
