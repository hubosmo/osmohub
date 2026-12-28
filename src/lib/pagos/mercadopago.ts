// Mercado Pago (Argentina, pesos), por REST (ADR 0051). Só no servidor.
import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "@/lib/env";
import { MARCA } from "@/lib/brand";

const API = "https://api.mercadopago.com";
// Nome na fatura do cartão: a marca em maiúsculas, sem acento (o Mercado Pago aceita até 13 caracteres)
const NA_FATURA = MARCA.nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().slice(0, 13);

export const mercadoPagoLigado = (): boolean => !!env.MERCADOPAGO_ACCESS_TOKEN;

async function chamar<T>(caminho: string, init?: RequestInit): Promise<T> {
  const resposta = await fetch(`${API}${caminho}`, {
    ...init,
    headers: { Authorization: `Bearer ${env.MERCADOPAGO_ACCESS_TOKEN}`, "Content-Type": "application/json", ...init?.headers },
    signal: AbortSignal.timeout(15_000),
    cache: "no-store",
  });
  if (!resposta.ok) throw new Error(`Mercado Pago ${resposta.status}: ${(await resposta.text()).slice(0, 300)}`);
  return (await resposta.json()) as T;
}

// Os endereços de volta e de aviso só valem em HTTPS: no computador de quem desenvolve ficam de fora
const seguro = (url: string | undefined) => (url?.startsWith("https://") ? url.replace(/\/$/, "") : null);

export type Preferencia = { pagoId: string; titulo: string; valor: number; email: string };

// Pagamento único (Checkout Pro). Devolve o endereço para onde mandar o aluno
export async function criarPreferencia({ pagoId, titulo, valor, email }: Preferencia): Promise<{ id: string; url: string }> {
  const site = seguro(env.NEXT_PUBLIC_APP_URL);
  const volta = site ? `${site}/planes/pago?pago=${pagoId}` : null;
  const r = await chamar<{ id: string; init_point: string }>("/checkout/preferences", {
    method: "POST",
    headers: { "X-Idempotency-Key": pagoId },
    body: JSON.stringify({
      items: [{ id: pagoId, title: titulo.slice(0, 250), quantity: 1, unit_price: valor, currency_id: "ARS" }],
      payer: { email },
      external_reference: pagoId,
      metadata: { pago_id: pagoId },
      statement_descriptor: NA_FATURA,
      ...(volta ? { back_urls: { success: volta, pending: volta, failure: volta }, auto_return: "approved" } : {}),
      ...(site ? { notification_url: `${site}/api/pagos/mercadopago` } : {}),
    }),
  });
  return { id: r.id, url: r.init_point };
}

export type PagamentoMP = { id: number; status: string; external_reference: string | null; transaction_amount: number; currency_id: string };

export const buscarPagamento = (id: string) => chamar<PagamentoMP>(`/v1/payments/${encodeURIComponent(id)}`);

// ── Débito automático mensal (Suscripciones, `/preapproval`) ──────────────────────────────────────────────────
// O aluno autoriza na página do Mercado Pago (status «pending» até lá). O e-mail precisa ser o da conta do Mercado
// Pago que paga: se não bater, o Mercado Pago recusa a cobrança

export type NovaAssinatura = { suscripcionId: string; titulo: string; valor: number; emailPagador: string };

export async function criarAssinatura({ suscripcionId, titulo, valor, emailPagador }: NovaAssinatura): Promise<{ id: string; url: string }> {
  const site = seguro(env.NEXT_PUBLIC_APP_URL);
  // `back_url` é obrigatório. No computador de quem desenvolve (sem HTTPS) a volta fica na página do Mercado Pago
  const volta = site ? `${site}/planes/pago?suscripcion=${suscripcionId}` : "https://www.mercadopago.com.ar/subscriptions";
  const r = await chamar<{ id: string; init_point: string }>("/preapproval", {
    method: "POST",
    headers: { "X-Idempotency-Key": suscripcionId },
    body: JSON.stringify({
      reason: titulo.slice(0, 60),
      external_reference: suscripcionId,
      payer_email: emailPagador,
      auto_recurring: { frequency: 1, frequency_type: "months", transaction_amount: valor, currency_id: "ARS" },
      back_url: volta,
      status: "pending",
    }),
  });
  return { id: r.id, url: r.init_point };
}

export type AssinaturaMP = { id: string; status: string; external_reference: string | null };
export type CobrancaMP = {
  id: number;
  preapproval_id: string;
  status: string;
  transaction_amount: number;
  currency_id: string;
  payment?: { id: number; status: string } | null;
};

export const buscarAssinatura = (id: string) => chamar<AssinaturaMP>(`/preapproval/${encodeURIComponent(id)}`);
export const buscarCobranca = (id: string) => chamar<CobrancaMP>(`/authorized_payments/${encodeURIComponent(id)}`);

// Todas as cobranças da assinatura, em páginas no tamanho padrão do Mercado Pago (ele recusa `limit` grande)
export async function cobrancasDaAssinatura(id: string): Promise<CobrancaMP[]> {
  const todas: CobrancaMP[] = [];
  for (let pagina = 0; pagina < 50; pagina++) {
    const r = await chamar<{ results?: CobrancaMP[]; paging?: { total?: number } }>(
      `/authorized_payments/search?preapproval_id=${encodeURIComponent(id)}&offset=${todas.length}`,
    );
    const lote = r.results ?? [];
    todas.push(...lote);
    if (lote.length === 0 || todas.length >= (r.paging?.total ?? 0)) break;
  }
  return todas;
}

export async function cancelarAssinatura(id: string): Promise<void> {
  await chamar(`/preapproval/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify({ status: "cancelled" }) });
}

// Assinatura do aviso: HMAC-SHA256 do modelo «id:<data.id>;request-id:<x-request-id>;ts:<ts>;» com a chave secreta.
// Sem a chave configurada, deixa passar: o pagamento é sempre conferido de novo na API, com o nosso token
export function avisoAutentico(cabecalhos: Headers, dataId: string | null): boolean {
  const segredo = env.MERCADOPAGO_WEBHOOK_SECRET;
  if (!segredo) return true;
  const partes = Object.fromEntries((cabecalhos.get("x-signature") ?? "").split(",").map((p) => p.trim().split("=", 2)));
  const { ts, v1 } = partes as Record<string, string | undefined>;
  if (!ts || !v1) return false;
  const pedido = cabecalhos.get("x-request-id");
  const id = dataId && /^[a-z0-9]+$/i.test(dataId) ? dataId.toLowerCase() : dataId;
  const modelo = `${id ? `id:${id};` : ""}${pedido ? `request-id:${pedido};` : ""}ts:${ts};`;
  const certo = Buffer.from(createHmac("sha256", segredo).update(modelo).digest("hex"));
  const recebido = Buffer.from(v1);
  return certo.length === recebido.length && timingSafeEqual(certo, recebido);
}
