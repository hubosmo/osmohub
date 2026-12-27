"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth/session";
import { MARCA } from "@/lib/brand";
import { criarSuscripcion, guardarPreapproval, mudarStatus, suscripcionVigente } from "@/lib/db/suscripciones";
import { cancelarAssinatura, criarAssinatura, mercadoPagoLigado } from "@/lib/pagos/mercadopago";
import { cursosDoPedido } from "@/lib/pagos/pedido";
import { precioDe } from "@/lib/planes";

const ERRO = "No pudimos iniciar la suscripción. Intenta nuevamente en unos minutos.";

// Débito automático mensal em pesos (ADR 0051), do aluno da sessão. O preço sai da marca, nunca do navegador.
// `emailPagador`: o e-mail da conta do Mercado Pago que vai pagar (o Mercado Pago recusa a cobrança se não bater)
export async function suscribirseConMercadoPago(slugs: string[], emailPagador: string): Promise<{ url?: string; erro?: string }> {
  const user = await getSessionUser();
  if (!user?.email) return { erro: "Inicia sesión para suscribirte." };
  const precos = MARCA.portada.precos;
  if (!MARCA.recursos.controleDeAcesso || !precos || !mercadoPagoLigado()) return { erro: ERRO };
  const correo = z.string().trim().toLowerCase().email().max(200).safeParse(emailPagador);
  if (!correo.success) return { erro: "Escribe un correo válido." };
  if (await suscripcionVigente(user.id)) return { erro: "Ya tienes una suscripción activa. Cancélala en «Tu suscripción» para cambiar de plan." };

  const pedido = await cursosDoPedido(slugs);
  if ("erro" in pedido) return pedido;
  const valor = precioDe(precos, pedido.cursos.length, "mensual");
  if (!valor) return { erro: "Escríbenos para armar este plan." };

  try {
    const id = await criarSuscripcion({ usuarioId: user.id, email: user.email, emailPagador: correo.data, cursos: pedido.cursos.map((c) => c.slug), valor });
    const titulo = `${MARCA.nome} · ${pedido.cursos.map((c) => c.nome).join(" y ")} · mensual`;
    const { id: preapprovalId, url } = await criarAssinatura({ suscripcionId: id, titulo, valor, emailPagador: correo.data });
    await guardarPreapproval(id, preapprovalId);
    return { url };
  } catch (e) {
    console.error("[suscribirseConMercadoPago]", e instanceof Error ? e.message : e);
    return { erro: ERRO };
  }
}

// Botão de baixa: cancela a assinatura vigente do aluno da sessão. Não cobra mais; o acesso vale até o fim do mês pago
export async function cancelarSuscripcion(): Promise<{ ok?: true; erro?: string }> {
  const user = await getSessionUser();
  if (!user) return { erro: "Inicia sesión para continuar." };
  const s = await suscripcionVigente(user.id);
  if (!s) return { erro: "No encontramos una suscripción activa." };
  try {
    if (s.preapproval_id) await cancelarAssinatura(s.preapproval_id);
    await mudarStatus(s.id, "cancelada");
    revalidatePath("/planes");
    return { ok: true };
  } catch (e) {
    console.error("[cancelarSuscripcion]", e instanceof Error ? e.message : e);
    return { erro: "No pudimos cancelar ahora. Intenta nuevamente en unos minutos." };
  }
}
