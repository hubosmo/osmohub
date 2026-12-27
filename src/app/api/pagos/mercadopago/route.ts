import { NextResponse, type NextRequest } from "next/server";
import { avisoAutentico } from "@/lib/pagos/mercadopago";
import { confirmarPagamentoMercadoPago } from "@/lib/pagos/confirmar";

// Aviso do Mercado Pago (webhook). Responde 200 rápido; o pagamento é conferido na API antes de qualquer liberação
export async function POST(request: NextRequest) {
  const url = new URL(request.url);
  const corpo = (await request.json().catch(() => null)) as { type?: string; data?: { id?: string | number } } | null;
  const tipo = corpo?.type ?? url.searchParams.get("type") ?? url.searchParams.get("topic");
  const dataId = url.searchParams.get("data.id") ?? (corpo?.data?.id != null ? String(corpo.data.id) : url.searchParams.get("id"));

  if (!avisoAutentico(request.headers, dataId)) return NextResponse.json({ ok: false }, { status: 401 });

  if (tipo === "payment" && dataId) {
    try {
      await confirmarPagamentoMercadoPago(dataId);
    } catch (e) {
      // 500: o Mercado Pago tenta de novo mais tarde
      console.error("[pagos/mercadopago]", e instanceof Error ? e.message : e);
      return NextResponse.json({ ok: false }, { status: 500 });
    }
  }
  return NextResponse.json({ ok: true });
}
