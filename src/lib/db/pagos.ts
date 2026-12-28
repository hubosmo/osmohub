import { prisma } from "@/lib/db/prisma";
import { venceDepoisDe } from "@/lib/accesos";
import { MESES, type Plazo } from "@/lib/planes";

export type NovoPago = { usuarioId: string; email: string; provedor: "mercadopago" | "asaas"; cursos: string[]; plazo: Plazo; moeda: "ARS" | "BRL"; valor: number };

export async function criarPago(p: NovoPago): Promise<string> {
  const { id } = await prisma.pago.create({
    data: { usuario_id: p.usuarioId, email: p.email, provedor: p.provedor, cursos: p.cursos, plazo: p.plazo, moeda: p.moeda, valor: p.valor },
    select: { id: true },
  });
  return id;
}

export async function guardarReferencia(id: string, referencia: string): Promise<void> {
  await prisma.pago.update({ where: { id }, data: { referencia } });
}

export async function pagoDoAluno(id: string, usuarioId: string) {
  return prisma.pago.findFirst({ where: { id, usuario_id: usuarioId }, select: { id: true, status: true, cursos: true, plazo: true, valor: true, moeda: true, provedor: true, referencia: true } });
}

export type Confirmacao = { pagoId: string; pagamentoId: string; aprovado: boolean; status: string; valor: number; moeda: string };

// Aplica o que o provedor confirmou. Libera o acesso uma vez só: o pagamento aprovado é marcado e o acesso dado na
// mesma transação, e só se ainda não tinha sido aplicado (aviso repetido não soma meses de novo)
export async function aplicarConfirmacao(c: Confirmacao, agora = new Date()): Promise<"liberado" | "ja-aplicado" | "atualizado" | "ignorado"> {
  const pago = await prisma.pago.findUnique({ where: { id: c.pagoId } });
  if (!pago) return "ignorado";
  if (pago.aplicado_em) {
    if (!c.aprovado) await prisma.pago.update({ where: { id: pago.id }, data: { status: c.status } });
    return "ja-aplicado";
  }
  if (!c.aprovado) {
    await prisma.pago.update({ where: { id: pago.id }, data: { status: c.status, pagamento_id: c.pagamentoId } });
    return "atualizado";
  }
  // Valor menor ou outra moeda: não libera, fica para conferir à mão
  if (c.moeda !== pago.moeda || Math.round(c.valor) < pago.valor) {
    await prisma.pago.update({ where: { id: pago.id }, data: { status: "revisar", pagamento_id: c.pagamentoId } });
    return "atualizado";
  }

  const meses = MESES[pago.plazo as Plazo] ?? 0;
  return prisma.$transaction(async (tx) => {
    const marcado = await tx.pago.updateMany({ where: { id: pago.id, aplicado_em: null }, data: { status: "aprobado", pagamento_id: c.pagamentoId, aplicado_em: agora } });
    if (marcado.count === 0) return "ja-aplicado" as const;
    const cursos = await tx.curso.findMany({ where: { slug: { in: pago.cursos } }, select: { id: true } });
    for (const { id: curso_id } of cursos) {
      // Soma a partir do acesso que ainda vale (de qualquer origem), para quem renova antes de vencer não perder dias
      const atual = await tx.acceso.aggregate({ where: { email: pago.email, curso_id }, _max: { vence_em: true } });
      const base = atual._max.vence_em && atual._max.vence_em > agora ? atual._max.vence_em : agora;
      const vence_em = venceDepoisDe(base, meses);
      await tx.acceso.upsert({
        where: { email_curso_id_origem: { email: pago.email, curso_id, origem: "pago" } },
        create: { email: pago.email, curso_id, vence_em, origem: "pago" },
        update: { vence_em },
      });
    }
    return "liberado" as const;
  });
}
