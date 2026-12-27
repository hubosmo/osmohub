"use server";

import { getSessionUser } from "@/lib/auth/session";
import { MARCA } from "@/lib/brand";
import { getConteudoPublico } from "@/lib/db/portada";
import { criarPago, guardarReferencia } from "@/lib/db/pagos";
import { estaPronta } from "@/components/marketing/montar-materias";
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
  if (!Array.isArray(slugs) || slugs.length === 0 || slugs.some((s) => typeof s !== "string")) return { erro: "Elige al menos una materia." };

  // Só se vende matéria publicada e com alguma unidade pronta, como no carrinho
  const cursos = (await getConteudoPublico()).filter((c) => slugs.includes(c.slug) && c.disciplinas.some(estaPronta));
  if (cursos.length !== new Set(slugs).size) return { erro: "Una de las materias todavía no está disponible." };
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
