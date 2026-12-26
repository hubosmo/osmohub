// Prova de que a sessão acabou de vir do link de recuperação (ADR 0046). Sem ela, `/redefinir-senha` deixaria
// qualquer um diante de um computador logado trocar a senha sem saber a atual.
import { createHmac, timingSafeEqual } from "node:crypto";

export const COOKIE_RECUPERACAO = "recuperacion";
export const VALIDADE_RECUPERACAO_SEG = 30 * 60;

const assinar = (mensagem: string, chave: string) => createHmac("sha256", chave).update(`recuperacao.${mensagem}`).digest("base64url");

export function criarMarcaDeRecuperacao(userId: string, agora = Date.now()): string | null {
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!chave) return null;
  const mensagem = `${userId}.${agora}`;
  return `${mensagem}.${assinar(mensagem, chave)}`;
}

export function marcaDeRecuperacaoVale(valor: string | undefined, userId: string, agora = Date.now()): boolean {
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const [id, carimbo, assinatura, sobra] = (valor ?? "").split(".");
  if (!chave || !assinatura || sobra !== undefined || id !== userId) return false;
  const idade = agora - Number(carimbo);
  if (!(idade >= -5_000 && idade <= VALIDADE_RECUPERACAO_SEG * 1000)) return false;
  const certa = Buffer.from(assinar(`${id}.${carimbo}`, chave));
  const recebida = Buffer.from(assinatura);
  return certa.length === recebida.length && timingSafeEqual(certa, recebida);
}
