import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { inicioDoMes } from "@/lib/db/finanzas";
import { nomesDosEmails } from "@/lib/db/finanzas-alunos";
import { GRUPOS, STATUS_DO_GRUPO, type FiltrosPago, type GrupoPago } from "@/lib/pagos-filtros";

// Lista completa de pagamentos do admin, com filtros, paginação e o CSV. A data de um pagamento é quando foi
// aprovado; sem aprovação, quando foi aberto (a mesma regra das somas do painel Finanzas)

export type FilaPago = {
  id: string;
  fecha: Date;
  email: string;
  nome: string;
  materias: string[];
  plazo: string;
  debito: boolean;
  moeda: string;
  valor: number;
  status: string;
  provedor: string;
  pagamentoId: string | null;
};

const MESES_DO_PERIODO = { mes: 1, "3m": 3, "12m": 12 } as const;
const LIMITE_CSV = 10_000;

async function onde(f: FiltrosPago, agora: Date, semGrupo = false): Promise<Prisma.PagoWhereInput> {
  const e: Prisma.PagoWhereInput[] = [];
  if (!semGrupo && f.grupo !== "todos") e.push({ status: { in: STATUS_DO_GRUPO[f.grupo] } });
  if (f.moeda) e.push({ moeda: f.moeda });
  if (f.plazo) e.push({ plazo: f.plazo });
  if (f.periodo !== "todo") {
    const inicio = inicioDoMes(agora, MESES_DO_PERIODO[f.periodo] - 1);
    e.push({ OR: [{ aplicado_em: { gte: inicio } }, { aplicado_em: null, criado_em: { gte: inicio } }] });
  }
  if (f.busca) {
    // O nome está na conta (users); o pagamento guarda só o e-mail
    const contas = await prisma.user.findMany({ where: { nome: { contains: f.busca, mode: "insensitive" } }, select: { email: true }, take: 200 });
    e.push({ OR: [{ email: { contains: f.busca, mode: "insensitive" } }, { email: { in: contas.map((c) => c.email) } }] });
  }
  return { AND: e };
}

async function montar(linhas: Prisma.PagoGetPayload<object>[]): Promise<FilaPago[]> {
  const [nomeDe, cursos] = await Promise.all([
    nomesDosEmails(linhas.map((l) => l.email)),
    prisma.curso.findMany({ select: { slug: true, nome: true } }),
  ]);
  const nomeDoSlug = new Map(cursos.map((c) => [c.slug, c.nome]));
  return linhas.map((l) => ({
    id: l.id,
    fecha: l.aplicado_em ?? l.criado_em,
    email: l.email,
    nome: nomeDe(l.email),
    materias: l.cursos.map((s) => nomeDoSlug.get(s) ?? s),
    plazo: l.plazo,
    debito: l.suscripcion_id !== null,
    moeda: l.moeda,
    valor: l.valor,
    status: l.status,
    provedor: l.provedor,
    pagamentoId: l.pagamento_id,
  }));
}

export type ListaDePagos = {
  pagos: FilaPago[];
  total: number;
  // Soma por moeda: dos aprovados quando o filtro é «Todos»; senão, do grupo escolhido
  soma: { moeda: string; valor: number }[];
  contagem: Record<GrupoPago, number>;
};

export async function listarPagos(f: FiltrosPago, mostrar: number, agora = new Date()): Promise<ListaDePagos> {
  const [where, whereSemGrupo] = await Promise.all([onde(f, agora), onde(f, agora, true)]);
  const whereSoma = f.grupo === "todos" ? { AND: [where, { status: "aprobado" }] } : where;
  const [linhas, total, soma, porStatus] = await Promise.all([
    prisma.pago.findMany({ where, orderBy: { criado_em: "desc" }, take: mostrar }),
    prisma.pago.count({ where }),
    prisma.pago.groupBy({ by: ["moeda"], where: whereSoma, _sum: { valor: true } }),
    prisma.pago.groupBy({ by: ["status"], where: whereSemGrupo, _count: true }),
  ]);

  const contagem = Object.fromEntries(GRUPOS.map((g) => [g, 0])) as Record<GrupoPago, number>;
  for (const s of porStatus) {
    contagem.todos += s._count;
    for (const [grupo, status] of Object.entries(STATUS_DO_GRUPO)) if (status.includes(s.status)) contagem[grupo as GrupoPago] += s._count;
  }

  return {
    pagos: await montar(linhas),
    total,
    soma: soma.map((s) => ({ moeda: s.moeda, valor: s._sum.valor ?? 0 })).sort((a, b) => a.moeda.localeCompare(b.moeda)),
    contagem,
  };
}

// Até 10.000 linhas, da mais recente à mais antiga
export async function pagosParaCsv(f: FiltrosPago, agora = new Date()): Promise<FilaPago[]> {
  const linhas = await prisma.pago.findMany({ where: await onde(f, agora), orderBy: { criado_em: "desc" }, take: LIMITE_CSV });
  return montar(linhas);
}
