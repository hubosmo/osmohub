import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { medir } from "@/lib/perf-log";
import { acessoAuth } from "@/lib/auth/acesso-auth";
import { COOKIE_SESSAO_VERIFICADA, criarMarca, marcaRecente } from "@/lib/auth/sessao-verificada";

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
    pathname.startsWith("/mi-cuenta") ||
    pathname.startsWith("/novedades") ||
    pathname.startsWith("/planes") ||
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
    // Com a busca junto: o plano escolhido na página inicial (`/planes?materias=…`) sobrevive ao login
    url.search = "";
    url.searchParams.set("redirectTo", pathname + request.nextUrl.search);
    if (sessaoEncerrada) url.searchParams.set("motivo", "sesion-cerrada");
    return NextResponse.redirect(url);
  }

  // Sem Supabase configurado só se deixa passar fora de produção
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    if (isProtected && process.env.NODE_ENV === "production") return redirectToLogin();
    return NextResponse.next();
  }

  let supabaseResponse = NextResponse.next({ request });

  // A renovação da sessão conta no limite do Supabase: vai com o IP do aluno (ADR 0040). Só chamadas de Auth aqui
  const acesso = acessoAuth(request.headers);
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    acesso.chave,
    {
      global: { headers: acesso.headers },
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

  // ADR 0038: `getClaims` confere a assinatura do token localmente (chaves ES256 do projeto, em memória), sem rede.
  // A confirmação no Supabase (`getUser`, rede), que derruba a sessão encerrada por outro login (ADR 0036), roda no
  // máximo uma vez por minuto por sessão, marcada num cookie assinado (lib/auth/sessao-verificada.ts).
  let autenticado = false;
  let marcaNova: string | null = null;
  try {
    const { data, error } = await medir("proxy: auth.getClaims", () => supabase.auth.getClaims());
    const sessaoId = typeof data?.claims?.session_id === "string" ? data.claims.session_id : null;
    autenticado = !!data?.claims?.sub && !!sessaoId;
    // Havia cookie de sessão e ele não vale mais: o token venceu e a renovação foi recusada ("Refresh Token Not Found",
    // visto nos logs de produção). O Supabase apaga a sessão e devolve só "sem sessão", sem o código, então o sinal é
    // o cookie ter existido. Sem cookie nenhum (nunca entrou ou saiu pelo botão), não há aviso.
    const tinhaCookieDeSessao = request.cookies.getAll().some((c) => c.name.startsWith("sb-") && c.name.includes("-auth-token"));
    sessaoEncerrada = !autenticado && (tinhaCookieDeSessao || error?.code === "session_not_found" || error?.code === "refresh_token_not_found");

    if (autenticado && sessaoId && !(await marcaRecente(request.cookies.get(COOKIE_SESSAO_VERIFICADA)?.value, sessaoId))) {
      const { data: u, error: e } = await medir("proxy: auth.getUser (confirmação)", () => supabase.auth.getUser());
      autenticado = !!u.user;
      // O token tem assinatura válida, mas o Supabase recusou (erro 4xx): a sessão foi encerrada no servidor
      // (outro login ou troca de senha). Falha de rede (sem status) só manda ao login, sem o aviso.
      // 429 (limite de requisições do Supabase) não é sessão encerrada: não mostra o aviso
      sessaoEncerrada = !autenticado && !!e?.status && e.status >= 400 && e.status < 500 && e.status !== 429;
      if (!autenticado) console.warn(`[auth] sessão recusada pelo Supabase: ${e?.code ?? "sem código"} (${e?.status ?? "sem status"})`);
      if (autenticado) marcaNova = await criarMarca(sessaoId);
    }
  } catch {
    // Não foi possível validar a sessão: tratar como não autenticado (falha fechada)
    autenticado = false;
  }

  if (isProtected && !autenticado) return redirectToLogin();
  if (marcaNova) {
    supabaseResponse.cookies.set(COOKIE_SESSAO_VERIFICADA, marcaNova, {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60,
    });
  }

  // O papel ADMIN NÃO é checado aqui: o proxy fica na frente de tudo, sem Prisma, e o papel
  // pode estar só na tabela `users`. A checagem fica em (admin)/layout.tsx e em cada
  // server action de admin (lib/auth/admin.ts). Ver docs/decisions/0011.

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|mp3)$).*)",
  ],
};
