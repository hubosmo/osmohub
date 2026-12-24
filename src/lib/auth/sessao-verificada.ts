// Marca, num cookie assinado, que a sessão foi confirmada no Supabase há pouco (ADR 0038).
// O proxy confere o token localmente a cada página e só volta ao Supabase (rede) quando a marca tem mais de
// `INTERVALO_MS`. Assim, uma sessão encerrada por outro login (ADR 0036) cai em até esse intervalo, em qualquer página,
// sem pagar uma chamada de rede em toda navegação. A assinatura (HMAC) impede que o próprio aluno forje a marca para
// pular a checagem. Usa Web Crypto (sem dependências), disponível no runtime do proxy.

export const COOKIE_SESSAO_VERIFICADA = "sessao_verificada";
export const INTERVALO_MS = 60_000;

function segredo(): string | null {
  // A chave de serviço do Supabase já é um segredo só do servidor; aqui serve só como chave do HMAC
  return process.env.SUPABASE_SERVICE_ROLE_KEY || null;
}

async function assinar(mensagem: string, chave: string): Promise<string> {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(chave), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const assinatura = await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(mensagem));
  return Buffer.from(assinatura).toString("base64url");
}

// Valor do cookie para esta sessão, carimbado agora. null se não houver segredo configurado.
export async function criarMarca(sessaoId: string, agora = Date.now()): Promise<string | null> {
  const chave = segredo();
  if (!chave) return null;
  const mensagem = `${sessaoId}.${agora}`;
  return `${mensagem}.${await assinar(mensagem, chave)}`;
}

// true se o cookie é desta sessão, foi assinado por nós e tem menos de `INTERVALO_MS`
export async function marcaRecente(valor: string | undefined, sessaoId: string, agora = Date.now()): Promise<boolean> {
  const chave = segredo();
  if (!chave || !valor) return false;
  const partes = valor.split(".");
  if (partes.length !== 3) return false;
  const [id, carimbo, assinatura] = partes;
  const quando = Number(carimbo);
  if (id !== sessaoId || !Number.isFinite(quando) || agora - quando > INTERVALO_MS || quando > agora + 5_000) return false;
  return assinatura === (await assinar(`${id}.${carimbo}`, chave));
}
