// Confere um pagamento na API do provedor e aplica (ADR 0051). Usado pelo aviso (webhook) e pela volta do aluno
// (página de volta do Mercado Pago, janela do Pix): os caminhos chegam ao mesmo resultado, e o primeiro libera o acesso
import { aplicarConfirmacao } from "@/lib/db/pagos";
import { buscarCobrancaAsaas } from "./asaas";
import { buscarPagamento } from "./mercadopago";

export async function confirmarPagamentoMercadoPago(pagamentoId: string): Promise<void> {
  const p = await buscarPagamento(pagamentoId);
  if (!p.external_reference) return;
  const resultado = await aplicarConfirmacao({
    pagoId: p.external_reference,
    pagamentoId: String(p.id),
    aprovado: p.status === "approved",
    status: STATUS[p.status] ?? p.status,
    valor: p.transaction_amount,
    moeda: p.currency_id,
  });
  if (resultado === "liberado") console.info(`[pagos] acesso liberado pelo pagamento ${p.id}`);
}

const STATUS: Record<string, string> = {
  approved: "aprobado", pending: "pendiente", in_process: "pendiente", authorized: "pendiente",
  rejected: "rechazado", cancelled: "cancelado", refunded: "reembolsado", charged_back: "contracargo",
};

// O mesmo para uma cobrança Pix do Asaas. Vencida continua «pendiente»: o QR ainda pode ser pago
export async function confirmarCobrancaAsaas(cobrancaId: string): Promise<void> {
  const c = await buscarCobrancaAsaas(cobrancaId);
  if (!c.externalReference) return;
  const status = c.deleted ? "cancelado" : (STATUS_ASAAS[c.status] ?? "pendiente");
  const resultado = await aplicarConfirmacao({ pagoId: c.externalReference, pagamentoId: c.id, aprovado: status === "aprobado", status, valor: c.value, moeda: "BRL" });
  if (resultado === "liberado") console.info(`[pagos] acesso liberado pela cobrança ${c.id}`);
}

const STATUS_ASAAS: Record<string, string> = {
  RECEIVED: "aprobado", CONFIRMED: "aprobado", RECEIVED_IN_CASH: "aprobado", DUNNING_RECEIVED: "aprobado",
  PENDING: "pendiente", OVERDUE: "pendiente", AWAITING_RISK_ANALYSIS: "pendiente",
  REFUNDED: "reembolsado", REFUND_REQUESTED: "reembolsado", REFUND_IN_PROGRESS: "reembolsado",
  CHARGEBACK_REQUESTED: "contracargo", CHARGEBACK_DISPUTE: "contracargo", AWAITING_CHARGEBACK_REVERSAL: "contracargo",
};
