import { NextResponse, type NextRequest } from "next/server";
import { avisoAsaasAutentico } from "@/lib/pagos/asaas";
import { confirmarCobrancaAsaas } from "@/lib/pagos/confirmar";

// Aviso do Asaas (webhook). O corpo só diz qual cobrança mudou: ela é conferida na API antes de qualquer liberação.
// Aviso repetido não soma meses de novo (`aplicado_em`). Cobranças sem `externalReference` não são nossas: ignoradas
export async function POST(request: NextRequest) {
  if (!avisoAsaasAutentico(request.headers)) return NextResponse.json({ ok: false }, { status: 401 });

  const corpo = (await request.json().catch(() => null)) as { event?: string; payment?: { id?: string; externalReference?: string | null } } | null;
  const cobranca = corpo?.payment;
  if (corpo?.event?.startsWith("PAYMENT_") && cobranca?.id && cobranca.externalReference) {
    try {
      await confirmarCobrancaAsaas(cobranca.id);
    } catch (e) {
      // 500: o Asaas tenta de novo (depois de 15 falhas seguidas ele pausa a fila de avisos)
      console.error("[pagos/asaas]", e instanceof Error ? e.message : e);
      return NextResponse.json({ ok: false }, { status: 500 });
    }
  }
  return NextResponse.json({ ok: true });
}
