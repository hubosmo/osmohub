import { prisma } from "@/lib/db/prisma";
import { diaNaArgentina } from "@/lib/accesos";

// Parte de alunos do painel Finanzas: ativos, novos, vencimentos, quem saiu e conversão da prova. As contas são
// feitas no banco; só as listas que aparecem na tela trazem linhas. Um aluno é um e-mail, e uma matéria vale até o
// maior vencimento entre as origens (manual e paga).

export type Vencimiento = { email: string; nome: string; materias: string[]; venceEm: Date; renuevaSolo: boolean; manual: boolean };

const DIA = 86_400_000;

// Nome para mostrar: o da conta; sem conta, o que o admin escreveu no acesso; sem nenhum, o começo do e-mail
export async function nomesDosEmails(emails: string[]): Promise<(email: string) => string> {
  const unicos = [...new Set(emails)];
  if (unicos.length === 0) return (email) => email.split("@")[0];
  const [contas, accesos] = await Promise.all([
    prisma.user.findMany({ where: { email: { in: unicos } }, select: { email: true, nome: true } }),
    prisma.acceso.findMany({ where: { email: { in: unicos }, nome: { not: null } }, select: { email: true, nome: true }, orderBy: { atualizado_em: "asc" } }),
  ]);
  const nomes = new Map<string, string>();
  for (const a of accesos) if (a.nome) nomes.set(a.email, a.nome);
  for (const c of contas) if (c.nome) nomes.set(c.email, c.nome);
  return (email) => nomes.get(email) ?? email.split("@")[0];
}

export async function contarAlunos(agora: Date, inicio: Date, inicioAnterior: Date, fimAnterior: Date) {
  const [[ativos], [novos]] = await Promise.all([
    prisma.$queryRaw<{ activos: number; con_pago: number }[]>`
      SELECT count(*)::int AS activos, count(*) FILTER (WHERE pago)::int AS con_pago
      FROM (SELECT email, bool_or(origem = 'pago') AS pago FROM accesos WHERE vence_em > ${agora} GROUP BY email) t`,
    prisma.$queryRaw<{ nuevos: number; anteriores: number }[]>`
      SELECT count(*) FILTER (WHERE primeiro >= ${inicio} AND primeiro < ${agora})::int AS nuevos,
             count(*) FILTER (WHERE primeiro >= ${inicioAnterior} AND primeiro < ${fimAnterior})::int AS anteriores
      FROM (SELECT min(criado_em) AS primeiro FROM accesos GROUP BY email) t`,
  ]);
  return {
    activos: ativos.activos,
    conPago: ativos.con_pago,
    manuales: ativos.activos - ativos.con_pago,
    nuevos: novos.nuevos,
    nuevosAnterior: novos.anteriores,
  };
}

// Matérias que vencem nos próximos 30 dias, juntando as de um mesmo aluno que vencem no mesmo dia
export async function proximosVencimientos(agora: Date): Promise<Vencimiento[]> {
  const em30 = new Date(agora.getTime() + 30 * DIA);
  const [linhas, debitos] = await Promise.all([
    prisma.$queryRaw<{ email: string; curso: string; slug: string; vence: Date; origem: string }[]>`
      SELECT a.email, c.nome AS curso, c.slug, max(a.vence_em) AS vence, (array_agg(a.origem ORDER BY a.vence_em DESC))[1] AS origem
      FROM accesos a JOIN cursos c ON c.id = a.curso_id
      GROUP BY a.email, a.curso_id, c.nome, c.slug, c.ordem
      HAVING max(a.vence_em) > ${agora} AND max(a.vence_em) <= ${em30}
      ORDER BY vence, c.ordem`,
    prisma.suscripcion.findMany({ where: { status: "activa" }, select: { email: true, cursos: true } }),
  ]);
  const comDebito = new Set(debitos.flatMap((s) => s.cursos.map((slug) => `${s.email}|${slug}`)));
  const nomeDe = await nomesDosEmails(linhas.map((l) => l.email));

  const grupos = new Map<string, Vencimiento>();
  for (const l of linhas) {
    const renuevaSolo = comDebito.has(`${l.email}|${l.slug}`);
    const manual = l.origem === "manual";
    const chave = `${l.email}|${diaNaArgentina(l.vence)}`;
    const atual = grupos.get(chave);
    if (atual) {
      atual.materias.push(l.curso);
      atual.renuevaSolo &&= renuevaSolo;
      atual.manual &&= manual;
    } else {
      grupos.set(chave, { email: l.email, nome: nomeDe(l.email), materias: [l.curso], venceEm: l.vence, renuevaSolo, manual });
    }
  }
  return [...grupos.values()];
}

// Alunos que perderam todo acesso no período (o último vencimento caiu nele e nada mais vale). Até 50 na lista
export async function vencidosSinRenovar(agora: Date, inicio: Date): Promise<{ total: number; lista: Vencimiento[] }> {
  const [linhas, [contagem]] = await Promise.all([
    prisma.$queryRaw<{ email: string; vence: Date; materias: string[]; manual: boolean }[]>`
      SELECT a.email, max(a.vence_em) AS vence, array_agg(DISTINCT c.nome) AS materias, bool_and(a.origem = 'manual') AS manual
      FROM accesos a JOIN cursos c ON c.id = a.curso_id
      GROUP BY a.email
      HAVING max(a.vence_em) < ${agora} AND max(a.vence_em) >= ${inicio}
      ORDER BY vence DESC
      LIMIT 50`,
    prisma.$queryRaw<{ total: number }[]>`
      SELECT count(*)::int AS total FROM (
        SELECT email FROM accesos GROUP BY email HAVING max(vence_em) < ${agora} AND max(vence_em) >= ${inicio}
      ) t`,
  ]);
  const nomeDe = await nomesDosEmails(linhas.map((l) => l.email));
  return {
    total: contagem.total,
    lista: linhas.map((l) => ({ email: l.email, nome: nomeDe(l.email), materias: l.materias, venceEm: l.vence, renuevaSolo: false, manual: l.manual })),
  };
}

// Quem começou a prova gratuita no período e, desses, quantos já compraram alguma vez
export async function conversaoDaPrueba(inicio: Date): Promise<{ iniciadas: number; compraron: number }> {
  const [r] = await prisma.$queryRaw<{ iniciadas: number; compraron: number }[]>`
    SELECT count(*)::int AS iniciadas,
           count(*) FILTER (WHERE EXISTS (SELECT 1 FROM pagos p WHERE p.usuario_id = pr.usuario_id AND p.aplicado_em IS NOT NULL))::int AS compraron
    FROM pruebas pr WHERE pr.criado_em >= ${inicio}`;
  return r;
}
