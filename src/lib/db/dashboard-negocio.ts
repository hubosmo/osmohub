import { prisma } from "@/lib/db/prisma";
import { inicioDoMes } from "@/lib/db/finanzas";
import { nomesDosEmails, proximosVencimientos } from "@/lib/db/finanzas-alunos";
import { MESES, type Plazo } from "@/lib/planes";

// Dados do topo do /admin: poucos números (todos contados no banco) e a atividade recente. Mais leve que o painel
// Finanzas, que é aberto menos vezes.

const DIA = 86_400_000;
const POR_TIPO = 8;

export type TipoEvento = "pago" | "cuenta" | "acceso" | "cancelado" | "vencido";
export type Evento = { tipo: TipoEvento; fecha: Date; email: string; nome: string; detalle: string; valor?: { moeda: string; valor: number } };

export type ResumoNegocio = {
  activos: number;
  nuevos: number;
  ingresos: { moeda: string; valor: number; pagos: number }[];
  semana: { total: number; debenRenovar: number };
  revisar: number;
  pendientes: number;
  cuentas: { total: number; sinPlan: number; nuevasMes: number };
  actividad: Evento[];
};

export async function resumoDoNegocio(agora = new Date()): Promise<ResumoNegocio> {
  const inicio = inicioDoMes(agora, 0);
  const semanaPassada = new Date(agora.getTime() - 7 * DIA);
  const duasSemanas = new Date(agora.getTime() - 14 * DIA);

  const [[alunos], ingresos, vencimientos, revisar, pendientes, [cuentas], pagos, contas, manuais, cancelados, vencidos, cursos] = await Promise.all([
    prisma.$queryRaw<{ activos: number; nuevos: number }[]>`
      SELECT (SELECT count(DISTINCT email) FROM accesos WHERE vence_em > ${agora})::int AS activos,
             (SELECT count(*) FROM (SELECT min(criado_em) AS p FROM accesos GROUP BY email) t WHERE p >= ${inicio})::int AS nuevos`,
    prisma.pago.groupBy({ by: ["moeda"], where: { aplicado_em: { gte: inicio }, status: { notIn: ["reembolsado", "contracargo"] } }, _sum: { valor: true }, _count: true }),
    proximosVencimientos(agora),
    prisma.pago.count({ where: { aplicado_em: null, status: "revisar" } }),
    prisma.pago.count({ where: { aplicado_em: null, status: "pendiente", criado_em: { gte: semanaPassada } } }),
    // Contas de aluno (sem admins) e quantas não têm nenhum acesso valendo: cadastrou e não comprou, ou deixou vencer
    prisma.$queryRaw<{ total: number; sin_plan: number; nuevas: number }[]>`
      SELECT count(*)::int AS total,
             count(*) FILTER (WHERE NOT EXISTS (SELECT 1 FROM accesos a WHERE a.email = u.email AND a.vence_em > ${agora}))::int AS sin_plan,
             count(*) FILTER (WHERE u.criado_em >= ${inicio})::int AS nuevas
      FROM users u WHERE u.role = 'STUDENT'`,
    prisma.pago.findMany({ where: { aplicado_em: { not: null }, status: "aprobado" }, orderBy: { aplicado_em: "desc" }, take: POR_TIPO, select: { email: true, aplicado_em: true, plazo: true, moeda: true, valor: true, cursos: true, suscripcion_id: true } }),
    prisma.user.findMany({ where: { role: "STUDENT" }, orderBy: { criado_em: "desc" }, take: POR_TIPO, select: { email: true, criado_em: true } }),
    prisma.acceso.findMany({ where: { origem: "manual" }, orderBy: { criado_em: "desc" }, take: POR_TIPO, select: { email: true, criado_em: true, curso: { select: { nome: true } } } }),
    prisma.suscripcion.findMany({ where: { status: "cancelada" }, orderBy: { atualizado_em: "desc" }, take: POR_TIPO, select: { email: true, atualizado_em: true } }),
    // Matérias cujo último vencimento caiu nas duas últimas semanas (sem outra linha que ainda valha)
    prisma.$queryRaw<{ email: string; curso: string; vence: Date }[]>`
      SELECT a.email, c.nome AS curso, max(a.vence_em) AS vence
      FROM accesos a JOIN cursos c ON c.id = a.curso_id
      GROUP BY a.email, c.nome
      HAVING max(a.vence_em) < ${agora} AND max(a.vence_em) >= ${duasSemanas}
      ORDER BY vence DESC LIMIT ${POR_TIPO}`,
    prisma.curso.findMany({ select: { slug: true, nome: true } }),
  ]);

  const semana = vencimientos.filter((v) => v.venceEm.getTime() - agora.getTime() <= 7 * DIA);
  const nomeDoSlug = new Map(cursos.map((c) => [c.slug, c.nome]));
  const nomeDe = await nomesDosEmails([...pagos, ...contas, ...manuais, ...cancelados, ...vencidos].map((e) => e.email));
  const plano = (p: string) => (p in MESES ? { mensual: "Mensual", semestral: "Semestral", anual: "Anual" }[p as Plazo] : p);

  const eventos: Evento[] = [
    ...pagos.map((p): Evento => ({
      tipo: "pago", fecha: p.aplicado_em ?? agora, email: p.email, nome: nomeDe(p.email),
      detalle: `${p.suscripcion_id ? "Débito automático" : plano(p.plazo)} · ${p.cursos.map((s) => nomeDoSlug.get(s) ?? s).join(", ")}`,
      valor: { moeda: p.moeda, valor: p.valor },
    })),
    ...contas.map((c): Evento => ({ tipo: "cuenta", fecha: c.criado_em, email: c.email, nome: nomeDe(c.email), detalle: "Creó su cuenta" })),
    ...manuais.map((a): Evento => ({ tipo: "acceso", fecha: a.criado_em, email: a.email, nome: nomeDe(a.email), detalle: `Acceso manual a ${a.curso.nome}` })),
    ...cancelados.map((s): Evento => ({ tipo: "cancelado", fecha: s.atualizado_em, email: s.email, nome: nomeDe(s.email), detalle: "Canceló el débito automático" })),
    ...vencidos.map((v): Evento => ({ tipo: "vencido", fecha: v.vence, email: v.email, nome: nomeDe(v.email), detalle: `Venció su acceso a ${v.curso}` })),
  ];

  return {
    activos: alunos.activos,
    nuevos: alunos.nuevos,
    ingresos: ingresos.map((g) => ({ moeda: g.moeda, valor: g._sum.valor ?? 0, pagos: g._count })).sort((a, b) => a.moeda.localeCompare(b.moeda)),
    semana: { total: semana.length, debenRenovar: semana.filter((v) => !v.renuevaSolo && !v.manual).length },
    revisar,
    pendientes,
    cuentas: { total: cuentas.total, sinPlan: cuentas.sin_plan, nuevasMes: cuentas.nuevas },
    actividad: eventos.sort((a, b) => b.fecha.getTime() - a.fecha.getTime()).slice(0, 12),
  };
}
