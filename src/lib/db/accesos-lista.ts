import { prisma } from "@/lib/db/prisma";
import { diaNaArgentina, formatarVencimento } from "@/lib/accesos";

// Lista do admin «Accesos»: um cartão por aluno (e-mail), com as matérias dentro. Filtro, busca e paginação são
// feitos aqui, no servidor; só a página pedida vai para o navegador. Lê as linhas inteiras de `accesos` (poucos
// campos): aguenta alguns milhares de alunos; acima disso, levar filtro e paginação para o SQL.

export const FILTROS_ACCESO = ["todos", "activos", "vencen", "vencidos", "pagos", "manuales", "debito"] as const;
export type FiltroAcceso = (typeof FILTROS_ACCESO)[number];
export const POR_PAGINA = 30;

const DIA = 86_400_000;
// "Vence pronto": nos próximos 30 dias e sem débito automático que renove sozinho
const PRONTO = 30 * DIA;

export type MateriaDoAluno = {
  id: string; // linha que vale (a de maior vencimento); é nela que se muda a data
  curso: string;
  vence: string;
  venceDia: string;
  vencido: boolean;
  dias: number;
  origem: "pago" | "manual";
  debito: boolean;
};

export type AlunoAcceso = { email: string; nome: string | null; temConta: boolean; materias: MateriaDoAluno[] };
export type PainelAccesos = { alunos: AlunoAcceso[]; total: number; contagem: Record<FiltroAcceso, number> };

type Interno = AlunoAcceso & { criado: number; proximo: number; busca: string };

const semAcento = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function passa(a: Interno, filtro: FiltroAcceso): boolean {
  const ativas = a.materias.filter((m) => !m.vencido);
  switch (filtro) {
    case "todos": return true;
    case "activos": return ativas.length > 0;
    case "vencidos": return ativas.length === 0;
    case "vencen": return ativas.some((m) => !m.debito && m.dias * DIA <= PRONTO);
    case "pagos": return ativas.some((m) => m.origem === "pago");
    case "manuales": return ativas.some((m) => m.origem === "manual");
    case "debito": return a.materias.some((m) => m.debito);
  }
}

export async function painelAccesos(filtro: FiltroAcceso, busca: string, mostrar: number, agora = new Date()): Promise<PainelAccesos> {
  const [linhas, suscripciones] = await Promise.all([
    prisma.acceso.findMany({
      select: { id: true, email: true, nome: true, vence_em: true, origem: true, criado_em: true, curso: { select: { nome: true, slug: true, ordem: true } } },
    }),
    prisma.suscripcion.findMany({ where: { status: "activa" }, select: { email: true, cursos: true } }),
  ]);
  const comDebito = new Set(suscripciones.flatMap((s) => s.cursos.map((slug) => `${s.email}|${slug}`)));

  // Uma matéria por aluno: entre a linha manual e a paga, vale a de maior vencimento
  const alunos = new Map<string, Interno>();
  const ordemDaMateria = new Map<string, number>();
  const venceDaMateria = new Map<string, number>();
  for (const l of linhas) {
    const aluno = alunos.get(l.email) ?? { email: l.email, nome: null, temConta: false, materias: [], criado: 0, proximo: Infinity, busca: "" };
    if (l.nome) aluno.nome = l.nome;
    aluno.criado = Math.max(aluno.criado, l.criado_em.getTime());
    const chave = `${l.email}|${l.curso.nome}`;
    const atual = aluno.materias.find((m) => m.curso === l.curso.nome);
    if (!atual || l.vence_em.getTime() > (venceDaMateria.get(chave) ?? 0)) {
      venceDaMateria.set(chave, l.vence_em.getTime());
      const materia: MateriaDoAluno = {
        id: l.id,
        curso: l.curso.nome,
        vence: formatarVencimento(l.vence_em),
        venceDia: diaNaArgentina(l.vence_em),
        vencido: l.vence_em < agora,
        dias: Math.ceil((l.vence_em.getTime() - agora.getTime()) / DIA),
        origem: l.origem === "pago" ? "pago" : "manual",
        debito: comDebito.has(`${l.email}|${l.curso.slug}`),
      };
      aluno.materias = atual ? aluno.materias.map((m) => (m === atual ? materia : m)) : [...aluno.materias, materia];
    }
    ordemDaMateria.set(l.curso.nome, l.curso.ordem);
    alunos.set(l.email, aluno);
  }

  const contas = await prisma.user.findMany({ where: { email: { in: [...alunos.keys()] } }, select: { email: true, nome: true } });
  for (const c of contas) {
    const aluno = alunos.get(c.email);
    if (!aluno) continue;
    aluno.temConta = true;
    aluno.nome ??= c.nome || null;
  }

  const todos = [...alunos.values()];
  for (const a of todos) {
    a.materias.sort((x, y) => (ordemDaMateria.get(x.curso) ?? 0) - (ordemDaMateria.get(y.curso) ?? 0));
    a.proximo = Math.min(...a.materias.filter((m) => !m.vencido && !m.debito).map((m) => m.dias), Infinity);
    a.busca = semAcento(`${a.nome ?? ""} ${a.email}`);
  }

  const termo = semAcento(busca.trim());
  const buscados = termo ? todos.filter((a) => a.busca.includes(termo)) : todos;
  const contagem = Object.fromEntries(FILTROS_ACCESO.map((f) => [f, buscados.filter((a) => passa(a, f)).length])) as Record<FiltroAcceso, number>;
  const filtrados = buscados.filter((a) => passa(a, filtro));
  // "Vencen pronto" do mais urgente ao menos; o resto, do acesso mais recente ao mais antigo
  filtrados.sort(filtro === "vencen" ? (a, b) => a.proximo - b.proximo : (a, b) => b.criado - a.criado);

  return {
    alunos: filtrados.slice(0, mostrar).map(({ email, nome, temConta, materias }) => ({ email, nome, temConta, materias })),
    total: filtrados.length,
    contagem,
  };
}
