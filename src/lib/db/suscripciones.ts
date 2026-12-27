import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

// Débito automático mensal (ADR 0051). Status: pendiente (ainda não autorizou), activa, pausada, cancelada
export type StatusSuscripcion = "pendiente" | "activa" | "pausada" | "cancelada";

export type NovaSuscripcion = { usuarioId: string; email: string; emailPagador: string; cursos: string[]; valor: number };

export async function criarSuscripcion(s: NovaSuscripcion): Promise<string> {
  const { id } = await prisma.suscripcion.create({
    data: { usuario_id: s.usuarioId, email: s.email, email_pagador: s.emailPagador, provedor: "mercadopago", cursos: s.cursos, moeda: "ARS", valor: s.valor },
    select: { id: true },
  });
  return id;
}

export async function guardarPreapproval(id: string, preapprovalId: string): Promise<void> {
  await prisma.suscripcion.update({ where: { id }, data: { preapproval_id: preapprovalId } });
}

export const suscripcionPorId = (id: string) => prisma.suscripcion.findUnique({ where: { id } });

// Para a página de volta: a assinatura do aluno e se alguma cobrança dela já foi aprovada
export async function suscripcionDoAluno(id: string, usuarioId: string) {
  const s = await prisma.suscripcion.findFirst({ where: { id, usuario_id: usuarioId }, select: { id: true, status: true, preapproval_id: true } });
  if (!s) return null;
  const cobrado = await prisma.pago.count({ where: { suscripcion_id: s.id, status: "aprobado" } });
  return { ...s, cobrado: cobrado > 0 };
}

// A que está valendo (ativa ou pausada): uma por aluno
export function suscripcionVigente(usuarioId: string) {
  return prisma.suscripcion.findFirst({
    where: { usuario_id: usuarioId, status: { in: ["activa", "pausada"] } },
    orderBy: { criado_em: "desc" },
    select: { id: true, cursos: true, valor: true, status: true, preapproval_id: true, email_pagador: true },
  });
}

export async function mudarStatus(id: string, status: StatusSuscripcion): Promise<void> {
  await prisma.suscripcion.update({ where: { id }, data: { status } });
}

// Cada cobrança mensal aprovada vira uma linha em `pagos` (uma só por cobrança: `referencia` é única).
// Devolve o id do pagamento, novo ou o que já existia
export async function pagoDaCobranca(suscripcionId: string, cobrancaId: string): Promise<string | null> {
  const s = await prisma.suscripcion.findUnique({ where: { id: suscripcionId } });
  if (!s) return null;
  const referencia = `ap:${cobrancaId}`;
  const existente = await prisma.pago.findUnique({ where: { referencia }, select: { id: true } });
  if (existente) return existente.id;
  try {
    const { id } = await prisma.pago.create({
      data: { usuario_id: s.usuario_id, email: s.email, provedor: s.provedor, referencia, suscripcion_id: s.id, cursos: s.cursos, plazo: "mensual", moeda: s.moeda, valor: s.valor },
      select: { id: true },
    });
    return id;
  } catch (e) {
    // Aviso e página de volta ao mesmo tempo: o outro criou primeiro
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      return (await prisma.pago.findUnique({ where: { referencia }, select: { id: true } }))?.id ?? null;
    }
    throw e;
  }
}
