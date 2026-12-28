// Asaas (Brasil, Pix em reais), por REST (ADR 0051). Só no servidor.
import { timingSafeEqual } from "node:crypto";
import { env } from "@/lib/env";
import { MARCA } from "@/lib/brand";

// A chave diz o ambiente: $aact_hmlg_ é do sandbox, $aact_prod_ é de produção (contas e chaves separadas)
const API = () => (env.ASAAS_API_KEY?.startsWith("$aact_hmlg_") ? "https://api-sandbox.asaas.com/v3" : "https://api.asaas.com/v3");
// O Asaas exige User-Agent nas contas criadas desde 13/06/2024
const AGENTE = MARCA.nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

export const asaasLigado = (): boolean => !!env.ASAAS_API_KEY;

async function chamar<T>(caminho: string, init?: RequestInit): Promise<T> {
  const resposta = await fetch(`${API()}${caminho}`, {
    ...init,
    headers: { access_token: env.ASAAS_API_KEY ?? "", "User-Agent": AGENTE, "Content-Type": "application/json", ...init?.headers },
    signal: AbortSignal.timeout(15_000),
    cache: "no-store",
  });
  if (!resposta.ok) throw new Error(`Asaas ${resposta.status}: ${(await resposta.text()).slice(0, 300)}`);
  return (await resposta.json()) as T;
}

// O cliente do Asaas pelo CPF; se ainda não existe, é criado. O CPF fica só no Asaas, não no nosso banco.
// Sem notificações do Asaas: o aluno paga ali mesmo, na janela do Pix
export async function clienteDoCpf(cpf: string, nome: string, email: string): Promise<string> {
  const achados = await chamar<{ data: { id: string; deleted?: boolean }[] }>(`/customers?cpfCnpj=${cpf}`);
  const ativo = achados.data.find((c) => !c.deleted);
  if (ativo) return ativo.id;
  const novo = await chamar<{ id: string }>("/customers", {
    method: "POST",
    body: JSON.stringify({ name: nome.slice(0, 100), cpfCnpj: cpf, email, notificationDisabled: true }),
  });
  return novo.id;
}

export type NovaCobranca = { cliente: string; valor: number; descricao: string; pagoId: string };

// Cobrança Pix com vencimento amanhã (data de Brasília). O QR vale até bem depois disso, mas o carrinho gera outro a
// cada compra, com a cotação do dia
export async function criarCobrancaPix({ cliente, valor, descricao, pagoId }: NovaCobranca): Promise<string> {
  const amanha = new Date(Date.now() + 24 * 60 * 60 * 1000).toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
  const r = await chamar<{ id: string }>("/payments", {
    method: "POST",
    body: JSON.stringify({ customer: cliente, billingType: "PIX", value: valor, dueDate: amanha, description: descricao.slice(0, 500), externalReference: pagoId }),
  });
  return r.id;
}

export type QrPix = { imagem: string; copiaECola: string };

export async function qrDaCobranca(id: string): Promise<QrPix> {
  const r = await chamar<{ encodedImage: string; payload: string }>(`/payments/${encodeURIComponent(id)}/pixQrCode`);
  return { imagem: r.encodedImage, copiaECola: r.payload };
}

export type CobrancaAsaas = { id: string; status: string; value: number; externalReference: string | null; deleted?: boolean };

export const buscarCobrancaAsaas = (id: string) => chamar<CobrancaAsaas>(`/payments/${encodeURIComponent(id)}`);

// O aviso traz o token configurado no webhook no cabeçalho `asaas-access-token`. Sem o token configurado, deixa
// passar: a cobrança é sempre conferida de novo na API, com a nossa chave
export function avisoAsaasAutentico(cabecalhos: Headers): boolean {
  const token = env.ASAAS_WEBHOOK_TOKEN;
  if (!token) return true;
  const certo = Buffer.from(token);
  const recebido = Buffer.from(cabecalhos.get("asaas-access-token") ?? "");
  return certo.length === recebido.length && timingSafeEqual(certo, recebido);
}
