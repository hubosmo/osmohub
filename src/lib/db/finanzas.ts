import { prisma } from "@/lib/db/prisma";
import { diaNaArgentina } from "@/lib/accesos";
import { MESES, type Plazo } from "@/lib/planes";

// Painel financeiro do admin. Tudo sai das tabelas que já existem (pagos, accesos, suscripciones, pruebas).
// Valores brutos (antes da taxa do provedor) e sempre separados por moeda: pesos e reais nunca se somam.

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
function inicioDoMes(agora: Date, voltar: number): Date {
  const [a, m] = diaNaArgentina(agora).split("-").map(Number);
  const d = new Date(Date.UTC(a, m - 1 - voltar, 1));
  return new Date(`${d.toISOString().slice(0, 7)}-01T00:00:00-03:00`);
}

const chaveDoMes = (data: Date): string => diaNaArgentina(data).slice(0, 7);

export type ResumoMoeda = { ingresos: number; anterior: number; pagos: number; ticket: number; recurrente: number; suscripciones: number; devuelto: number };
export type Linha = { nome: string; valor: PorMoeda; cantidad: number };
export type Vencimiento = { email: string; nome: string; materias: string[]; venceEm: Date; renuevaSolo: boolean; manual: boolean };
export type PagoResumo = { id: string; email: string; nome: string; materias: string[]; plazo: string; moeda: string; valor: number; status: string; fecha: Date };

export type PainelFinanzas = {
  periodo: Periodo;
  moedas: Record<Moeda, ResumoMoeda>;
  meses: { mes: string; valor: PorMoeda }[];
  porPlazo: Linha[];
  porMateria: Linha[];
  alumnos: { activos: number; conPago: number; manuales: number; nuevos: number; nuevosAnterior: number };
  vencimientos: Vencimiento[];
  vencidos: Vencimiento[];
  bajas: { suscripciones: number; sinRenovar: number };
  prueba: { iniciadas: number; compraron: number };
  atencion: PagoResumo[];
  ultimos: PagoResumo[];
};

export async function painelFinanzas(periodo: Periodo, agora = new Date()): Promise<PainelFinanzas> {
  const meses = PERIODOS.find((p) => p.id === periodo)?.meses ?? 1;
  const inicio = inicioDoMes(agora, meses - 1);
  // Período anterior do mesmo tamanho, até o mesmo ponto: "este mes até hoje" contra "mês passado até o mesmo dia"
  const inicioAnterior = inicioDoMes(agora, meses * 2 - 1);
  const fimAnterior = new Date(inicioAnterior.getTime() + (agora.getTime() - inicio.getTime()));
  const inicioGrafico = inicioDoMes(agora, 11);
  const desde = inicioAnterior < inicioGrafico ? inicioAnterior : inicioGrafico;
  const em30 = new Date(agora.getTime() + 30 * DIA);

  const [aprovados, atencaoLinhas, ultimosLinhas, cursos, accesos, suscripciones, pruebas] = await Promise.all([
    prisma.pago.findMany({
      where: { aplicado_em: { gte: desde } },
      select: { usuario_id: true, cursos: true, plazo: true, moeda: true, valor: true, status: true, aplicado_em: true },
    }),
    prisma.pago.findMany({
      // Em revisão sempre; pendente só os recentes (os antigos são checkouts abandonados)
      where: { aplicado_em: null, OR: [{ status: "revisar" }, { status: "pendiente", criado_em: { gte: new Date(agora.getTime() - 7 * DIA) } }] },
      orderBy: { criado_em: "desc" },
      take: 20,
    }),
    prisma.pago.findMany({ where: { aplicado_em: { not: null } }, orderBy: { aplicado_em: "desc" }, take: 10 }),
    prisma.curso.findMany({ select: { id: true, slug: true, nome: true } }),
    prisma.acceso.findMany({ select: { email: true, nome: true, curso_id: true, vence_em: true, origem: true, criado_em: true } }),
    prisma.suscripcion.findMany({ select: { email: true, cursos: true, moeda: true, valor: true, status: true, atualizado_em: true } }),
    prisma.prueba.findMany({ where: { criado_em: { gte: inicio } }, select: { usuario_id: true } }),
  ]);

  const nomeDoSlug = new Map(cursos.map((c) => [c.slug, c.nome]));
  const nomeDoCurso = new Map(cursos.map((c) => [c.id, c.nome]));
  const materias = (slugs: string[]) => slugs.map((s) => nomeDoSlug.get(s) ?? s);

  // ── Receita ──
  const moedas = Object.fromEntries(MOEDAS.map((m) => [m, { ingresos: 0, anterior: 0, pagos: 0, ticket: 0, recurrente: 0, suscripciones: 0, devuelto: 0 }])) as Record<Moeda, ResumoMoeda>;
  const porMes = new Map<string, PorMoeda>();
  for (let i = 11; i >= 0; i--) porMes.set(chaveDoMes(inicioDoMes(agora, i)), zero());
  const plazos = new Map<string, Linha>();
  const porMateria = new Map<string, Linha>();
  const compradores = new Set<string>();

  for (const p of aprovados) {
    if (!ehMoeda(p.moeda) || !p.aplicado_em) continue;
    const quando = p.aplicado_em;
    compradores.add(p.usuario_id);
    if (DEVOLVIDO.includes(p.status)) {
      if (quando >= inicio) moedas[p.moeda].devuelto += p.valor;
      continue;
    }
    const mes = porMes.get(chaveDoMes(quando));
    if (mes) mes[p.moeda] += p.valor;
    if (quando >= inicioAnterior && quando < fimAnterior) moedas[p.moeda].anterior += p.valor;
    if (quando < inicio) continue;

    moedas[p.moeda].ingresos += p.valor;
    moedas[p.moeda].pagos += 1;
    const plazo = plazos.get(p.plazo) ?? { nome: p.plazo, valor: zero(), cantidad: 0 };
    plazo.valor[p.moeda] += p.valor;
    plazo.cantidad += 1;
    plazos.set(p.plazo, plazo);
    // Um pagamento de várias matérias divide o valor igualmente entre elas
    for (const nome of materias(p.cursos)) {
      const linha = porMateria.get(nome) ?? { nome, valor: zero(), cantidad: 0 };
      linha.valor[p.moeda] += Math.round(p.valor / p.cursos.length);
      linha.cantidad += 1;
      porMateria.set(nome, linha);
    }
  }
  for (const m of MOEDAS) moedas[m].ticket = moedas[m].pagos ? Math.round(moedas[m].ingresos / moedas[m].pagos) : 0;

  // ── Débito automático ──
  let canceladas = 0;
  const comDebito = new Set<string>();
  for (const s of suscripciones) {
    if (s.status === "activa" && ehMoeda(s.moeda)) {
      moedas[s.moeda].recurrente += s.valor;
      moedas[s.moeda].suscripciones += 1;
      for (const slug of s.cursos) comDebito.add(`${s.email}|${slug}`);
    }
    if (s.status === "cancelada" && s.atualizado_em >= inicio) canceladas += 1;
  }

  // ── Alunos e vencimentos (um aluno é um e-mail; uma matéria vale até o maior vencimento entre as origens) ──
  const slugDoCurso = new Map(cursos.map((c) => [c.id, c.slug]));
  const nomes = new Map<string, string>();
  type Direito = { email: string; curso: string; venceEm: Date; manual: boolean };
  const direitos = new Map<string, Direito>();
  const primeiroAcesso = new Map<string, Date>();
  for (const a of accesos) {
    if (a.nome) nomes.set(a.email, a.nome);
    const chave = `${a.email}|${a.curso_id}`;
    const atual = direitos.get(chave);
    if (!atual || a.vence_em > atual.venceEm) direitos.set(chave, { email: a.email, curso: a.curso_id, venceEm: a.vence_em, manual: a.origem === "manual" });
    const antes = primeiroAcesso.get(a.email);
    if (!antes || a.criado_em < antes) primeiroAcesso.set(a.email, a.criado_em);
  }
  const contas = await prisma.user.findMany({ where: { email: { in: [...primeiroAcesso.keys(), ...atencaoLinhas.map((p) => p.email), ...ultimosLinhas.map((p) => p.email)] } }, select: { email: true, nome: true } });
  for (const c of contas) if (c.nome) nomes.set(c.email, c.nome);
  const nomeDe = (email: string) => nomes.get(email) ?? email.split("@")[0];

  const ativos = new Map<string, boolean>(); // e-mail → tem alguma matéria paga
  const proximos = new Map<string, Vencimiento>();
  const vencidos = new Map<string, Vencimiento>();
  for (const d of direitos.values()) {
    const nome = nomeDoCurso.get(d.curso) ?? "";
    if (d.venceEm > agora) {
      ativos.set(d.email, (ativos.get(d.email) ?? false) || !d.manual);
      if (d.venceEm <= em30) {
        const renuevaSolo = comDebito.has(`${d.email}|${slugDoCurso.get(d.curso)}`);
        agrupar(proximos, d, nome, renuevaSolo, nomeDe);
      }
    } else if (d.venceEm >= inicio) {
      agrupar(vencidos, d, nome, false, nomeDe);
    }
  }
  const nuevosEntre = (de: Date, ate: Date) => [...primeiroAcesso.values()].filter((d) => d >= de && d < ate).length;

  const compraram = pruebas.filter((p) => p.usuario_id && compradores.has(p.usuario_id)).length;
  const resumo = (p: (typeof ultimosLinhas)[number]): PagoResumo => ({
    id: p.id, email: p.email, nome: nomeDe(p.email), materias: materias(p.cursos), plazo: p.plazo, moeda: p.moeda, valor: p.valor, status: p.status, fecha: p.aplicado_em ?? p.criado_em,
  });
  const linhasOrdenadas = (m: Map<string, Linha>) => [...m.values()].sort((a, b) => b.valor.ARS - a.valor.ARS || b.valor.BRL - a.valor.BRL);

  return {
    periodo,
    moedas,
    meses: [...porMes].map(([mes, valor]) => ({ mes, valor })),
    porPlazo: (Object.keys(MESES) as Plazo[]).map((id) => plazos.get(id) ?? { nome: id, valor: zero(), cantidad: 0 }),
    porMateria: linhasOrdenadas(porMateria),
    alumnos: {
      activos: ativos.size,
      conPago: [...ativos.values()].filter(Boolean).length,
      manuales: [...ativos.values()].filter((v) => !v).length,
      nuevos: nuevosEntre(inicio, agora),
      nuevosAnterior: nuevosEntre(inicioAnterior, fimAnterior),
    },
    vencimientos: [...proximos.values()].sort((a, b) => a.venceEm.getTime() - b.venceEm.getTime()),
    vencidos: [...vencidos.values()].filter((v) => !ativos.has(v.email)).sort((a, b) => b.venceEm.getTime() - a.venceEm.getTime()),
    bajas: { suscripciones: canceladas, sinRenovar: new Set([...vencidos.values()].map((v) => v.email).filter((email) => !ativos.has(email))).size },
    prueba: { iniciadas: pruebas.length, compraron: compraram },
    atencion: atencaoLinhas.map(resumo),
    ultimos: ultimosLinhas.map(resumo),
  };
}

// Junta as matérias de um mesmo aluno que vencem no mesmo dia numa linha só
function agrupar(mapa: Map<string, Vencimiento>, d: { email: string; venceEm: Date; manual: boolean }, materia: string, renuevaSolo: boolean, nomeDe: (email: string) => string): void {
  const chave = `${d.email}|${diaNaArgentina(d.venceEm)}`;
  const atual = mapa.get(chave);
  if (atual) {
    atual.materias.push(materia);
    atual.renuevaSolo &&= renuevaSolo;
    atual.manual &&= d.manual;
    return;
  }
  mapa.set(chave, { email: d.email, nome: nomeDe(d.email), materias: [materia], venceEm: d.venceEm, renuevaSolo, manual: d.manual });
}
