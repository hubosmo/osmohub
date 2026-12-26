// Plano de estudo de um parcial (ADR 0047). Não é gravado: cada visita reparte o que falta pelos dias que restam,
// então dia perdido se redistribui sozinho e mudar a data basta.
import { diaDaSemana, somarDias } from "@/lib/calendario";

export interface TemaDoPlano {
  id: string;
  titulo: string;
  up: string;
  path: string;
  completo: boolean;
  completoHoje: boolean;
  enfase: boolean; // é de uma área que o aluno quer priorizar
}

export interface Plano {
  total: number;
  vistos: number;
  diasDeEstudo: number; // dias com temas que restam, contando hoje
  diasDeRevisao: number;
  porDia: number;
  hoje: { tipo: "estudio" | "repaso" | "libre" | "sin-dias"; temas: TemaDoPlano[] };
  proximos: { fecha: string; temas: TemaDoPlano[] }[];
}

const MAXIMO_REVISAO = 3;

// Dias escolhidos de `desde` até a véspera
function diasDeEstudo(desde: string, fecha: string, semana: number[]): string[] {
  const dias: string[] = [];
  for (let d = desde; d < fecha && dias.length < 400; d = somarDias(d, 1)) if (semana.includes(diaDaSemana(d))) dias.push(d);
  return dias;
}

export function calcularPlano(e: { fecha: string; criadoEm: string; diasSemana: number[] }, temas: TemaDoPlano[], hoje: string): Plano {
  // O que o aluno quer priorizar vem primeiro; o resto mantém a ordem do curso
  const ordenados = [...temas].sort((a, b) => Number(b.enfase) - Number(a.enfase));
  // A revisão é medida pelo plano inteiro, para não sumir quando a prova chega perto
  const inteiro = diasDeEstudo(e.criadoEm < hoje ? e.criadoEm : hoje, e.fecha, e.diasSemana);
  const revisao = inteiro.slice(inteiro.length - Math.min(MAXIMO_REVISAO, Math.floor(inteiro.length * 0.2)));

  const restantes = diasDeEstudo(hoje, e.fecha, e.diasSemana);
  const semRevisao = restantes.filter((d) => !revisao.includes(d));
  const dias = semRevisao.length ? semRevisao : restantes; // já na revisão e ainda falta tema: usa o que há

  const feitosHoje = ordenados.filter((t) => t.completoHoje);
  const pendentes = ordenados.filter((t) => !t.completo);
  const hojeConta = dias[0] === hoje;
  // O que foi visto hoje entra na conta de hoje, senão a lista andaria a cada tema concluído
  const aRepartir = pendentes.length + (hojeConta ? feitosHoje.length : 0);
  const porDia = dias.length ? Math.ceil(aRepartir / dias.length) : 0;

  const deHoje = hojeConta ? pendentes.slice(0, Math.max(0, porDia - feitosHoje.length)) : [];
  let resto = pendentes.slice(deHoje.length);
  const futuros = dias.slice(hojeConta ? 1 : 0);
  const proximos = futuros.map((fecha, i) => {
    const quantos = Math.ceil(resto.length / (futuros.length - i));
    const lote = resto.slice(0, quantos);
    resto = resto.slice(quantos);
    return { fecha, temas: lote };
  }).filter((d) => d.temas.length);

  const tipo = !restantes.length ? "sin-dias" : restantes[0] !== hoje ? "libre" : hojeConta && (deHoje.length || feitosHoje.length) ? "estudio" : "repaso";
  // Na revisão, os temas priorizados voltam para uma segunda passada, repartidos entre os dias de repasso que restam
  const deRevisao = restantes.filter((d) => revisao.includes(d)).length;
  const priorizados = ordenados.filter((t) => t.enfase && t.completo);
  const passada = revisao.length ? Math.ceil(priorizados.length / revisao.length) : priorizados.length;
  const inicio = passada * Math.max(0, revisao.length - Math.max(deRevisao, 1));
  const repaso = tipo === "repaso" ? priorizados.slice(inicio, inicio + passada) : [];

  return {
    total: temas.length,
    vistos: temas.length - pendentes.length,
    diasDeEstudo: dias.length,
    diasDeRevisao: restantes.filter((d) => revisao.includes(d)).length,
    porDia,
    hoje: { tipo, temas: tipo === "estudio" ? [...feitosHoje, ...deHoje] : repaso },
    proximos,
  };
}

// Temas que faltam hoje, somando os planos e sem repetir
export function temasDeHoje(planos: Plano[]): { todos: TemaDoPlano[]; pendentes: TemaDoPlano[] } {
  const todos = [...new Map(planos.flatMap((p) => (p.hoje.tipo === "estudio" ? p.hoje.temas : [])).map((t) => [t.id, t])).values()];
  return { todos, pendentes: todos.filter((t) => !t.completo) };
}
