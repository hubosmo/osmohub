"use server";

import { getSessionUser } from "@/lib/auth/session";
import { MARCA } from "@/lib/brand";
import { getCotacaoDoReal } from "@/lib/cotacao";
import { cpfValido, soDigitos } from "@/lib/cpf";
import { criarPago, guardarReferencia, pagoDoAluno } from "@/lib/db/pagos";
import { asaasLigado, clienteDoCpf, criarCobrancaPix, qrDaCobranca } from "@/lib/pagos/asaas";
import { confirmarCobrancaAsaas } from "@/lib/pagos/confirmar";
import { cursosDoPedido } from "@/lib/pagos/pedido";
import { PLAZOS, precioDe, type Plazo } from "@/lib/planes";

const ERRO = "No pudimos generar el Pix. Intenta nuevamente en unos minutos.";

export type PixGerado = { pagoId: string; valor: number; imagem: string; copiaECola: string };

// Pix em reais (Asaas) do aluno da sessão, de qualquer prazo: o mensual é um Pix por mês, sem débito automático.
// O valor sai do preço em pesos da marca pela cotação do dia, arredondado para o real acima (ADR 0029), no servidor
export async function pagarConPix(slugs: string[], plazo: Plazo, cpf: string): Promise<{ pix?: PixGerado; erro?: string }> {
  const user = await getSessionUser();
  if (!user?.email) return { erro: "Inicia sesión para pagar." };
  const precos = MARCA.portada.precos;
  if (!MARCA.recursos.controleDeAcesso || !precos || !asaasLigado()) return { erro: ERRO };
  if (!PLAZOS.includes(plazo)) return { erro: ERRO };
  if (typeof cpf !== "string" || !cpfValido(cpf)) return { erro: "Revisa tu CPF: los números no coinciden." };
  const pedido = await cursosDoPedido(slugs);
  if ("erro" in pedido) return pedido;
  const { cursos } = pedido;
  const pesos = precioDe(precos, cursos.length, plazo);
  if (!pesos) return { erro: "Escríbenos para armar este plan." };
  const cotacao = await getCotacaoDoReal();
  if (!cotacao) return { erro: "No pudimos consultar la cotización del real. Intenta nuevamente en unos minutos." };
  const valor = Math.ceil(pesos / cotacao);

  try {
    const nome = (user.user_metadata?.full_name as string | undefined) ?? user.email.split("@")[0];
    const cliente = await clienteDoCpf(soDigitos(cpf), nome, user.email);
    const pagoId = await criarPago({ usuarioId: user.id, email: user.email, provedor: "asaas", cursos: cursos.map((c) => c.slug), plazo, moeda: "BRL", valor });
    const cobranca = await criarCobrancaPix({ cliente, valor, pagoId, descricao: `${MARCA.nome} · ${cursos.map((c) => c.nome).join(" y ")} · plan ${plazo}` });
    await guardarReferencia(pagoId, cobranca);
    const qr = await qrDaCobranca(cobranca);
    return { pix: { pagoId, valor, ...qr } };
  } catch (e) {
    console.error("[pagarConPix]", e instanceof Error ? e.message : e);
    return { erro: ERRO };
  }
}

// Situação do Pix, consultada pela janela enquanto o aluno paga. Ainda pendente, confere no Asaas: assim o acesso é
// liberado mesmo se o aviso atrasar ou não chegar
export async function estadoDoPix(pagoId: string): Promise<{ status: string }> {
  const user = await getSessionUser();
  if (!user || typeof pagoId !== "string") return { status: "desconocido" };
  const pago = await pagoDoAluno(pagoId, user.id);
  if (!pago) return { status: "desconocido" };
  if (pago.status !== "pendiente" || pago.provedor !== "asaas" || !pago.referencia) return { status: pago.status };
  try {
    await confirmarCobrancaAsaas(pago.referencia);
  } catch (e) {
    console.error("[estadoDoPix]", e instanceof Error ? e.message : e);
    return { status: pago.status };
  }
  return { status: (await pagoDoAluno(pagoId, user.id))?.status ?? pago.status };
}
