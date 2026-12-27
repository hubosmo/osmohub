// Confere a assinatura e as cobranças dela na API do Mercado Pago e aplica (ADR 0051). Usado pelo aviso (webhook) e
// pela página de volta: pode rodar quantas vezes for, cada cobrança soma um mês uma vez só
import { aplicarConfirmacao } from "@/lib/db/pagos";
import { mudarStatus, pagoDaCobranca, suscripcionPorId, type StatusSuscripcion } from "@/lib/db/suscripciones";
import { buscarAssinatura, buscarCobranca, cobrancasDaAssinatura } from "./mercadopago";

const STATUS: Record<string, StatusSuscripcion> = { pending: "pendiente", authorized: "activa", paused: "pausada", cancelled: "cancelada" };

export async function sincronizarSuscripcion(preapprovalId: string): Promise<void> {
  const a = await buscarAssinatura(preapprovalId);
  const s = a.external_reference ? await suscripcionPorId(a.external_reference) : null;
  if (!s || (s.preapproval_id && s.preapproval_id !== a.id)) return;

  const status = STATUS[a.status];
  if (status && status !== s.status) await mudarStatus(s.id, status);

  for (const c of await cobrancasDaAssinatura(a.id)) {
    if (c.payment?.status !== "approved") continue;
    const pagoId = await pagoDaCobranca(s.id, String(c.id));
    if (!pagoId) continue;
    const r = await aplicarConfirmacao({ pagoId, pagamentoId: String(c.payment.id), aprovado: true, status: "aprobado", valor: c.transaction_amount, moeda: c.currency_id });
    if (r === "liberado") console.info(`[pagos] mes liberado pela cobrança ${c.id} da assinatura ${a.id}`);
  }
}

// O aviso de cobrança traz o id da cobrança: acha a assinatura dela e sincroniza tudo
export async function sincronizarPelaCobranca(cobrancaId: string): Promise<void> {
  const c = await buscarCobranca(cobrancaId);
  if (c.preapproval_id) await sincronizarSuscripcion(c.preapproval_id);
}
