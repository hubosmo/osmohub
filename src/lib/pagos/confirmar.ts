// Confere um pagamento do Mercado Pago na API e aplica (ADR 0051). Usado pelo aviso (webhook) e pela página de volta:
// os dois caminhos chegam ao mesmo resultado, e o que vier primeiro libera o acesso
import { aplicarConfirmacao } from "@/lib/db/pagos";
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
