// Datas do calendário de «Mi plan» (ADR 0047), sem banco. Tudo em texto AAAA-MM-DD, no fuso da Argentina.
export const TIPOS_EVENTO = [
  { id: "parcial", nome: "Parcial", conPlan: true },
  { id: "final", nome: "Final / Mesa final", conPlan: true },
  { id: "laboratorio", nome: "Laboratorio", conPlan: false },
  { id: "seminario", nome: "Seminario", conPlan: false },
  { id: "practica", nome: "Práctica", conPlan: false },
  { id: "tutoria", nome: "Tutoría", conPlan: false },
  { id: "otro", nome: "Otro", conPlan: false },
] as const;

export type TipoEvento = (typeof TIPOS_EVENTO)[number]["id"];

export interface DadosEvento {
  tipo: TipoEvento;
  titulo: string;
  fecha: string;
  hora: string | null;
  upIds: string[];
  diasSemana: number[];
  enfasis: string[]; // nomes das áreas a priorizar; vazio = o sistema decide
}

export interface Evento extends DadosEvento {
  id: string;
  criadoEm: string; // AAAA-MM-DD em que foi criado
}

export const MAXIMO_EVENTOS = 100;
export const DIAS_PADRAO = [1, 2, 3, 4, 5, 6]; // segunda a sábado
export const DIAS_SEMANA = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
export const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

export const tipoDoEvento = (id: string) => TIPOS_EVENTO.find((t) => t.id === id) ?? TIPOS_EVENTO[TIPOS_EVENTO.length - 1];

export const hojeEnArgentina = (agora = new Date()): string =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Cordoba", year: "numeric", month: "2-digit", day: "2-digit" }).format(agora);

export const somarDias = (fecha: string, n: number): string => new Date(Date.parse(fecha) + n * 86_400_000).toISOString().slice(0, 10);
export const diaDaSemana = (fecha: string): number => new Date(fecha).getUTCDay();
export const diasHasta = (fecha: string, hoje: string): number => Math.round((Date.parse(fecha) - Date.parse(hoje)) / 86_400_000);

export function faltaPara(dias: number): string {
  if (dias < 0) return "Ya pasó";
  if (dias === 0) return "Es hoy";
  return dias === 1 ? "Mañana" : `Faltan ${dias} días`;
}

// «lun 12 abr»
export const fechaCorta = (fecha: string): string =>
  `${DIAS_SEMANA[diaDaSemana(fecha)]} ${Number(fecha.slice(8))} ${MESES[Number(fecha.slice(5, 7)) - 1].slice(0, 3)}`.toLowerCase();

const fechaValida = (f: string) => /^20\d{2}-\d{2}-\d{2}$/.test(f) && !Number.isNaN(Date.parse(f)) && new Date(f).toISOString().startsWith(f);

// O que vem do navegador é refeito aqui. Devolve a mensagem de erro ou os dados limpos.
export function normalizarEvento(d: DadosEvento): { erro: string } | { dados: DadosEvento } {
  const tipo = TIPOS_EVENTO.find((t) => t.id === d?.tipo);
  if (!tipo) return { erro: "Elige el tipo de fecha." };
  const fecha = String(d.fecha ?? "");
  if (!fechaValida(fecha)) return { erro: "Elige una fecha válida." };
  const hora = /^([01]\d|2[0-3]):[0-5]\d$/.test(String(d.hora ?? "")) ? String(d.hora) : null;
  const titulo = String(d.titulo ?? "").trim().slice(0, 80) || tipo.nome;
  const upIds = tipo.conPlan && Array.isArray(d.upIds) ? [...new Set(d.upIds.filter((x) => typeof x === "string" && x.length <= 40))].slice(0, 40) : [];
  const diasSemana = upIds.length && Array.isArray(d.diasSemana) ? [...new Set(d.diasSemana.filter((x) => Number.isInteger(x) && x >= 0 && x <= 6))].sort() : [];
  if (upIds.length && !diasSemana.length) return { erro: "Elige al menos un día de estudio." };
  const enfasis = upIds.length && Array.isArray(d.enfasis) ? [...new Set(d.enfasis.filter((x) => typeof x === "string" && x.length <= 120))].slice(0, 30) : [];
  return { dados: { tipo: tipo.id, titulo, fecha, hora, upIds, diasSemana, enfasis } };
}
