import { isIP } from "node:net";

// O Supabase Auth limita tentativas por IP. Como login, cadastro e renovação de sessão saem do nosso servidor,
// sem isto ele veria o IP da Vercel e todos os alunos dividiriam o mesmo limite (ADR 0040).
// O IP só é aceito pelo Supabase com chave secreta (`sb_secret_…`) e a opção ligada no painel.
// Sem `SUPABASE_SECRET_KEY`, segue com a chave pública, como antes.
// ATENÇÃO: a chave secreta ignora o RLS. Usar este acesso só para chamadas `supabase.auth.*`.
export function acessoAuth(cabecalhos: Headers): { chave: string; headers: Record<string, string> } {
  const secreta = process.env.SUPABASE_SECRET_KEY;
  if (!secreta?.startsWith("sb_secret_")) {
    return { chave: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, headers: {} };
  }

  // Na Vercel os dois cabeçalhos são reescritos pela borda, então o visitante não escolhe o próprio IP
  const ip = (cabecalhos.get("x-real-ip") ?? cabecalhos.get("x-forwarded-for")?.split(",")[0] ?? "").trim();
  return { chave: secreta, headers: isIP(ip) ? { "sb-forwarded-for": ip } : {} };
}

// 429 do Supabase: muitas tentativas pelo mesmo IP, ou e-mail pedido há pouco
export function ehLimiteDeTentativas(erro: { status?: number; message: string }): boolean {
  return erro.status === 429 || /rate limit|security purposes/i.test(erro.message);
}

export const MENSAGEM_MUITAS_TENTATIVAS = "Hiciste demasiados intentos. Espera unos minutos e intenta de nuevo.";
