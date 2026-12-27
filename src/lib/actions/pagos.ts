"use server";

import { getSessionUser } from "@/lib/auth/session";
import { MARCA } from "@/lib/brand";
import { criarPago, guardarReferencia } from "@/lib/db/pagos";
import { cursosDoPedido } from "@/lib/pagos/pedido";
import { criarPreferencia, mercadoPagoLigado } from "@/lib/pagos/mercadopago";
import { precioDe, type Plazo } from "@/lib/planes";

const ERRO = "No pudimos iniciar el pago. Intenta nuevamente en unos minutos.";

// Pagamento único em pesos (semestral ou anual) do aluno da sessão. O preço sai da marca, nunca do navegador
export async function pagarConMercadoPago(slugs: string[], plazo: Plazo): Promise<{ url?: string; erro?: string }> {
  const user = await getSessionUser();
  if (!user?.email) return { erro: "Inicia sesión para pagar." };
  const precos = MARCA.portada.precos;
  if (!MARCA.recursos.controleDeAcesso || !precos || !mercadoPagoLigado()) return { erro: ERRO };
  if (plazo !== "semestral" && plazo !== "anual") return { erro: ERRO };
  const pedido = await cursosDoPedido(slugs);
  if ("erro" in pedido) return pedido;
  const { cursos } = pedido;
  const valor = precioDe(precos, cursos.length, plazo);
  if (!valor) return { erro: "Escríbenos para armar este plan." };

  try {
    const pagoId = await criarPago({ usuarioId: user.id, email: user.email, provedor: "mercadopago", cursos: cursos.map((c) => c.slug), plazo, moeda: "ARS", valor });
    const titulo = `${MARCA.nome} · ${cursos.map((c) => c.nome).join(" y ")} · plan ${plazo}`;
    const { id, url } = await criarPreferencia({ pagoId, titulo, valor, email: user.email });
    await guardarReferencia(pagoId, id);
    return { url };
  } catch (e) {
    console.error("[pagarConMercadoPago]", e instanceof Error ? e.message : e);
    return { erro: ERRO };
  }
}
