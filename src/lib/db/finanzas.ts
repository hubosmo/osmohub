import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { diaNaArgentina } from "@/lib/accesos";
import { MESES, type Plazo } from "@/lib/planes";
import { contarAlunos, conversaoDaPrueba, nomesDosEmails, proximosVencimientos, vencidosSinRenovar, type Vencimiento } from "./finanzas-alunos";

// Painel financeiro do admin. As somas e contagens são feitas no banco (só as listas da tela trazem linhas), então
// o custo não cresce com o número de pagamentos e acessos. Valores brutos (antes da taxa do provedor) e sempre
// separados por moeda: pesos e reais nunca se somam.

export type { Vencimiento };
export type Moeda = "ARS" | "BRL";
export type Periodo = "mes" | "3m" | "12m";
export const PERIODOS: { id: Periodo; label: string; meses: number }[] = [
  { id: "mes", label: "Este mes", meses: 1 },
  { id: "3m", label: "3 meses", meses: 3 },
  { id: "12m", label: "12 meses", meses: 12 },
];

type PorMoeda = Record<Moeda, number>;
const zero = (): PorMoeda => ({ ARS: 0, BRL: 0 });
const MOEDAS: Moeda[] = ["ARS", "BRL"];
const ehMoeda = (m: string): m is Moeda => m === "ARS" || m === "BRL";
// Reembolsado ou contestado depois de aprovado não conta como receita
const DEVOLVIDO = ["reembolsado", "contracargo"];
const DIA = 86_400_000;

// Primeiro dia do mês (na Argentina) `voltar` meses antes do mês de `agora`
export function inicioDoMes(agora: Date, voltar: number): Date {
  const [a, m] = diaNaArgentina(agora).split("-").map(Number);
  const d = new Date(Date.UTC(a, m - 1 - voltar, 1));
  return new Date(`${d.toISOString().slice(0, 7)}-01T00:00:00-03:00`);
}

export type ResumoMoeda = { ingresos: number; anterior: number; pagos: number; ticket: number; recurrente: number; suscripciones: number; devuelto: number };
export type Linha = { nome: string; valor: PorMoeda; cantidad: number };
export type PagoResumo = { id: string; email: string; nome: string; materias: string[]; plazo: string; moeda: string; valor: number; status: string; fecha: Date };

export type PainelFinanzas = {
  periodo: Periodo;
  moedas: Record<Moeda, ResumoMoeda>;
  meses: { mes: string; valor: PorMoeda }[];
  porPlazo: Linha[];
  porMateria: Linha[];
  alumnos: { activos: number; conPago: number; manuales: number; nuevos: number; nuevosAnterior: number };
  vencimientos: Vencimiento[];
  vencidos: { total: number; lista: Vencimiento[] };
  bajas: { suscripciones: number };
  prueba: { iniciadas: number; compraron: number };
  revisar: PagoResumo[];
  pendientes: { total: number; lista: PagoResumo[] };
  ultimos: PagoResumo[];
};

const VALIDO = { status: { notIn: DEVOLVIDO } };

export async function painelFinanzas(periodo: Periodo, agora = new Date()): Promise<PainelFinanzas> {
  const meses = PERIODOS.find((p) => p.id === periodo)?.meses ?? 1;
  const inicio = inicioDoMes(agora, meses - 1);
  // Período anterior do mesmo tamanho, até o mesmo ponto: "este mes até hoje" contra "mês passado até o mesmo dia"
  const inicioAnterior = inicioDoMes(agora, meses * 2 - 1);
  const fimAnterior = new Date(inicioAnterior.getTime() + (agora.getTime() - inicio.getTime()));
  const inicioGrafico = inicioDoMes(agora, 11);
  const semanaPassada = new Date(agora.getTime() - 7 * DIA);
  const PENDENTE = { aplicado_em: null, status: "pendiente", criado_em: { gte: semanaPassada } };

  const [
    noPeriodo, anterior, devolvido, porMes, plazos, materias, suscricoes, canceladas,
    revisarLinhas, pendentesLinhas, pendentesTotal, ultimosLinhas, cursos, alumnos, vencimientos, vencidos, prueba,
  ] = await Promise.all([
    prisma.pago.groupBy({ by: ["moeda"], where: { aplicado_em: { gte: inicio }, ...VALIDO }, _sum: { valor: true }, _count: true }),
    prisma.pago.groupBy({ by: ["moeda"], where: { aplicado_em: { gte: inicioAnterior, lt: fimAnterior }, ...VALIDO }, _sum: { valor: true } }),
    prisma.pago.groupBy({ by: ["moeda"], where: { aplicado_em: { gte: inicio }, status: { in: DEVOLVIDO } }, _sum: { valor: true } }),
    prisma.$queryRaw<{ mes: string; moeda: string; total: number }[]>`
      SELECT to_char((aplicado_em AT TIME ZONE 'UTC') AT TIME ZONE 'America/Argentina/Buenos_Aires', 'YYYY-MM') AS mes, moeda, sum(valor)::int AS total
      FROM pagos WHERE aplicado_em >= ${inicioGrafico} AND status NOT IN (${Prisma.join(DEVOLVIDO)})
      GROUP BY 1, 2`,
    prisma.pago.groupBy({ by: ["plazo", "moeda"], where: { aplicado_em: { gte: inicio }, ...VALIDO }, _sum: { valor: true }, _count: true }),
    // Um pagamento de várias matérias divide o valor igualmente entre elas
    prisma.$queryRaw<{ slug: string; moeda: string; total: number; cantidad: number }[]>`
      SELECT c AS slug, moeda, sum(round(valor::numeric / cardinality(cursos)))::int AS total, count(*)::int AS cantidad
      FROM pagos, unnest(cursos) AS c
      WHERE aplicado_em >= ${inicio} AND status NOT IN (${Prisma.join(DEVOLVIDO)})
      GROUP BY 1, 2`,
    prisma.suscripcion.groupBy({ by: ["moeda"], where: { status: "activa" }, _sum: { valor: true }, _count: true }),
    prisma.suscripcion.count({ where: { status: "cancelada", atualizado_em: { gte: inicio } } }),
    prisma.pago.findMany({ where: { aplicado_em: null, status: "revisar" }, orderBy: { criado_em: "desc" }, take: 50 }),
    prisma.pago.findMany({ where: PENDENTE, orderBy: { criado_em: "desc" }, take: 20 }),
    prisma.pago.count({ where: PENDENTE }),
    prisma.pago.findMany({ where: { aplicado_em: { not: null } }, orderBy: { aplicado_em: "desc" }, take: 10 }),
    prisma.curso.findMany({ select: { slug: true, nome: true } }),
    contarAlunos(agora, inicio, inicioAnterior, fimAnterior),
    proximosVencimientos(agora),
    vencidosSinRenovar(agora, inicio),
    conversaoDaPrueba(inicio),
  ]);

  const nomeDoSlug = new Map(cursos.map((c) => [c.slug, c.nome]));
  const nomesDasMaterias = (slugs: string[]) => slugs.map((s) => nomeDoSlug.get(s) ?? s);

  // ── Receita por moeda ──
  const moedas = Object.fromEntries(MOEDAS.map((m) => [m, { ingresos: 0, anterior: 0, pagos: 0, ticket: 0, recurrente: 0, suscripciones: 0, devuelto: 0 }])) as Record<Moeda, ResumoMoeda>;
  for (const g of noPeriodo) if (ehMoeda(g.moeda)) { moedas[g.moeda].ingresos = g._sum.valor ?? 0; moedas[g.moeda].pagos = g._count; }
  for (const g of anterior) if (ehMoeda(g.moeda)) moedas[g.moeda].anterior = g._sum.valor ?? 0;
  for (const g of devolvido) if (ehMoeda(g.moeda)) moedas[g.moeda].devuelto = g._sum.valor ?? 0;
  for (const g of suscricoes) if (ehMoeda(g.moeda)) { moedas[g.moeda].recurrente = g._sum.valor ?? 0; moedas[g.moeda].suscripciones = g._count; }
  for (const m of MOEDAS) moedas[m].ticket = moedas[m].pagos ? Math.round(moedas[m].ingresos / moedas[m].pagos) : 0;

  // ── Gráfico: os 12 meses, com zero nos que não venderam ──
  const grafico = new Map<string, PorMoeda>();
  for (let i = 11; i >= 0; i--) grafico.set(diaNaArgentina(inicioDoMes(agora, i)).slice(0, 7), zero());
  for (const r of porMes) { const mes = grafico.get(r.mes); if (mes && ehMoeda(r.moeda)) mes[r.moeda] = r.total; }

  // ── Por plano e por matéria ──
  const porPlazo = (Object.keys(MESES) as Plazo[]).map((id): Linha => {
    const linha: Linha = { nome: id, valor: zero(), cantidad: 0 };
    for (const g of plazos) if (g.plazo === id && ehMoeda(g.moeda)) { linha.valor[g.moeda] += g._sum.valor ?? 0; linha.cantidad += g._count; }
    return linha;
  });
  const materia = new Map<string, Linha>();
  for (const r of materias) {
    if (!ehMoeda(r.moeda)) continue;
    const nome = nomeDoSlug.get(r.slug) ?? r.slug;
    const linha = materia.get(nome) ?? { nome, valor: zero(), cantidad: 0 };
    linha.valor[r.moeda] += r.total;
    linha.cantidad += r.cantidad;
    materia.set(nome, linha);
  }

  // ── Listas de pagamentos ──
  const nomeDe = await nomesDosEmails([...revisarLinhas, ...pendentesLinhas, ...ultimosLinhas].map((p) => p.email));
  const resumo = (p: (typeof ultimosLinhas)[number]): PagoResumo => ({
    id: p.id, email: p.email, nome: nomeDe(p.email), materias: nomesDasMaterias(p.cursos), plazo: p.plazo, moeda: p.moeda, valor: p.valor, status: p.status, fecha: p.aplicado_em ?? p.criado_em,
  });

  return {
    periodo,
    moedas,
    meses: [...grafico].map(([mes, valor]) => ({ mes, valor })),
    porPlazo,
    porMateria: [...materia.values()].sort((a, b) => b.valor.ARS - a.valor.ARS || b.valor.BRL - a.valor.BRL),
    alumnos,
    vencimientos,
    vencidos,
    bajas: { suscripciones: canceladas },
    prueba,
    revisar: revisarLinhas.map(resumo),
    pendientes: { total: pendentesTotal, lista: pendentesLinhas.map(resumo) },
    ultimos: ultimosLinhas.map(resumo),
  };
}
