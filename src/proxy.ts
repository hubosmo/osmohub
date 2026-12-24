import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { medir } from "@/lib/perf-log";

// Next 16: o antigo `middleware.ts` agora é `proxy.ts` e roda no Node.js, na região da função (iad1), perto do Supabase (ADR 0037)
export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Rotas protegidas — exigem autenticação
  const isStudentRoute =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/cursos") ||
    pathname.startsWith("/quizzes") ||
    pathname.startsWith("/cuestionarios") ||
    pathname.startsWith("/videos") ||
    pathname.startsWith("/plan-de-estudios") ||
    pathname.startsWith("/mi-progreso") ||
    pathname.startsWith("/novedades") ||
    pathname.startsWith("/simulaciones") ||
    pathname.startsWith("/biblioteca") ||
    pathname.startsWith("/configuracion");

  const isAdminRoute = pathname.startsWith("/admin");
  const isProtected = isStudentRoute || isAdminRoute;

  // Preenchida abaixo, quando o Supabase diz que a sessão deixou de existir
  let sessaoEncerrada = false;

  function redirectToLogin() {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("redirectTo", pathname);
    if (sessaoEncerrada) url.searchParams.set("motivo", "sesion-cerrada");
    return NextResponse.redirect(url);
  }

  // Sem Supabase configurado só se deixa passar fora de produção
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    if (isProtected && process.env.NODE_ENV === "production") return redirectToLogin();
    return NextResponse.next();
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  let user = null;
  try {
    const { data, error } = await medir("proxy: auth.getUser", () => supabase.auth.getUser());
    user = data.user;
    // A sessão deixou de existir no servidor (outro login ou troca de senha, ADR 0036): o login mostra o aviso
    sessaoEncerrada = !user && error?.code === "session_not_found";
  } catch {
    // Não foi possível validar a sessão: tratar como não autenticado (falha fechada)
    user = null;
  }

  if (isProtected && !user) return redirectToLogin();

  // O papel ADMIN NÃO é checado aqui: o proxy fica na frente de tudo, sem Prisma, e o papel
  // pode estar só na tabela `users`. A checagem fica em (admin)/layout.tsx e em cada
  // server action de admin (lib/auth/admin.ts). Ver docs/decisions/0011.

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
