// Catálogo das conquistas do aluno (ADR 0048). Fica no código, sem cadastro no admin, e vale para as duas marcas.
// Módulo puro: usado no servidor (o que foi alcançado) e no cliente (só os tipos).
import { MARCA, nomeDoNivel } from "@/lib/brand";
import { LIMIARES, VISUAL_DO_NIVEL, indicePorTemas } from "@/lib/niveis-aluno";

export type IconeConquista = "video" | "lectura" | "cuestionario" | "perfecto" | "tema" | "racha" | "up" | "nivel";

// Nível visual, do mais simples ao mais vistoso: primeiros passos, domínio e grandes marcos
export type NivelConquista = "paso" | "dominio" | "hito";

export type Conquista = {
  chave: string;
  titulo: string;
  descricao: string;
  icone: IconeConquista;
  nivel: NivelConquista;
  // Marco = comemoração grande (popup); as outras aparecem num aviso no canto
  marco: boolean;
};

// Card da galeria: ganho ou ainda bloqueado, com o quanto falta
export type ConquistaDaGaleria = Conquista & { ganha: boolean; atual: number; meta: number };

// O que o aluno já fez, medido a partir do progresso
export type MedidasDoAluno = {
  videos: number;
  lecturas: number;
  cuestionariosAprobados: number;
  cuestionariosPerfectos: number;
  temas: number;
  ups: { chave: string; nome: string; completos: number; total: number }[];
  cursos: { slug: string; nome: string; completos: number; total: number }[];
};

type Regra = Conquista & { meta: number; medida: (m: MedidasDoAluno) => number };

const regra = (chave: string, titulo: string, descricao: string, icone: IconeConquista, nivel: NivelConquista, meta: number, medida: Regra["medida"], marco = false): Regra =>
  ({ chave, titulo, descricao, icone, nivel, marco, meta, medida });

const CATALOGO: Regra[] = [
  regra("primer-video", "Primer video", "Viste tu primer video completo.", "video", "paso", 1, (m) => m.videos),
  regra("primera-lectura", "Primera lectura", "Leíste tu primer artículo hasta el final.", "lectura", "paso", 1, (m) => m.lecturas),
  regra("primer-cuestionario", "Primer cuestionario aprobado", "Aprobaste tu primer cuestionario.", "cuestionario", "paso", 1, (m) => m.cuestionariosAprobados),
  regra("primer-tema", "Primer tema completo", "Completaste tu primer tema.", "tema", "paso", 1, (m) => m.temas),
  regra("puntaje-perfecto", "Puntaje perfecto", "100 % en un cuestionario. ¡Impecable!", "perfecto", "dominio", 1, (m) => m.cuestionariosPerfectos),
  regra("cuestionarios-10", "10 cuestionarios aprobados", "Ya aprobaste diez cuestionarios.", "racha", "dominio", 10, (m) => m.cuestionariosAprobados, true),
  regra("temas-10", "10 temas completos", "Diez temas completos. ¡Vas con todo!", "racha", "dominio", 10, (m) => m.temas, true),
  regra("temas-50", "50 temas completos", "Cincuenta temas completos. ¡Enorme!", "racha", "hito", 50, (m) => m.temas, true),
  regra("cuestionarios-50", "50 cuestionarios aprobados", "Ya aprobaste cincuenta cuestionarios.", "racha", "dominio", 50, (m) => m.cuestionariosAprobados, true),
  regra("temas-100", "100 temas completos", "Cien temas completos. ¡Imparable!", "racha", "hito", 100, (m) => m.temas, true),
  regra("temas-200", "200 temas completos", "Doscientos temas completos. ¡Leyenda!", "racha", "hito", 200, (m) => m.temas, true),
];

// A entrada no primeiro nível: comemorada na primeira vez que o aluno novo sai do painel. Não entra na galeria.
export const CHAVE_BIENVENIDA = "bienvenida";

function conquistaDeBienvenida(): Conquista {
  return {
    chave: CHAVE_BIENVENIDA,
    titulo: `¡Ahora eres ${MARCA.nomesDeNivel[0]}!`,
    descricao: "Aquí empieza tu camino. Completa temas para subir de nivel.",
    icone: "nivel",
    nivel: VISUAL_DO_NIVEL[0],
    marco: true,
  };
}

const PREFIXO_UP = "up:";
const PREFIXO_NIVEL = "nivel:";
const PREFIXO_CURSO = "curso:";
// Último nível (Integrador): na galeria tem um card próprio
const ULTIMO_NIVEL = LIMIARES.length - 1;

const upCompleta = (u: { completos: number; total: number }) => u.total > 0 && u.completos >= u.total;

function conquistaDeUp(chave: string, nome: string | null): Conquista {
  const nivel = nomeDoNivel("disciplina", { minusculo: true });
  return {
    chave: PREFIXO_UP + chave,
    titulo: `¡${nomeDoNivel("disciplina")} completa!`,
    descricao: nome ? `Completaste todos los temas de «${nome}».` : `Completaste todos los temas de una ${nivel}.`,
    icone: "up",
    nivel: "hito",
    marco: true,
  };
}

// Curso (na Oxígeno, disciplina) com todos os temas completos
function conquistaDeCurso(slug: string, nome: string | null): Conquista {
  const { singular, feminino } = MARCA.niveis.curso;
  const completo = feminino ? "completa" : "completo";
  return {
    chave: PREFIXO_CURSO + slug,
    titulo: `¡${singular} ${completo}!`,
    descricao: nome ? `Completaste todos los temas de ${nome}.` : `Completaste todos los temas de ${feminino ? "una" : "un"} ${singular.toLowerCase()}.`,
    icone: "up",
    nivel: "hito",
    marco: true,
  };
}

// Subida de nível num curso. O primeiro nível é o de entrada (`CHAVE_BIENVENIDA`).
function conquistaDeNivel(slug: string, indice: number, curso: string | null): Conquista {
  return {
    chave: `${PREFIXO_NIVEL}${slug}:${indice}`,
    titulo: `¡Ahora eres ${MARCA.nomesDeNivel[indice]}!`,
    descricao: curso ? `Subiste de nivel en ${curso}.` : "Subiste de nivel.",
    icone: "nivel",
    nivel: VISUAL_DO_NIVEL[indice],
    marco: true,
  };
}

// Maior nível já gravado em cada curso: vale mesmo que a porcentagem caia depois
export function nivelGravado(chaves: Iterable<string>, slug: string): number {
  const prefixo = `${PREFIXO_NIVEL}${slug}:`;
  let maior = 0;
  for (const chave of chaves) if (chave.startsWith(prefixo)) maior = Math.max(maior, Number(chave.slice(prefixo.length)) || 0);
  return maior;
}

export function chavesAlcancadas(m: MedidasDoAluno): string[] {
  return [
    ...CATALOGO.filter((c) => c.medida(m) >= c.meta).map((c) => c.chave),
    ...m.ups.filter(upCompleta).map((u) => PREFIXO_UP + u.chave),
    ...m.cursos.filter(upCompleta).map((c) => PREFIXO_CURSO + c.slug),
    ...m.cursos.flatMap((c) =>
      Array.from({ length: indicePorTemas(c.completos, c.total) }, (_, i) => `${PREFIXO_NIVEL}${c.slug}:${i + 1}`),
    ),
  ];
}

// Textos de uma chave gravada. null = conquista que saiu do catálogo
export function conquistaPorChave(chave: string, m: Pick<MedidasDoAluno, "ups" | "cursos">): Conquista | null {
  if (chave === CHAVE_BIENVENIDA) return conquistaDeBienvenida();
  if (chave.startsWith(PREFIXO_UP)) {
    const id = chave.slice(PREFIXO_UP.length);
    return conquistaDeUp(id, m.ups.find((u) => u.chave === id)?.nome ?? null);
  }
  if (chave.startsWith(PREFIXO_CURSO)) {
    const slug = chave.slice(PREFIXO_CURSO.length);
    return conquistaDeCurso(slug, m.cursos.find((c) => c.slug === slug)?.nome ?? null);
  }
  if (chave.startsWith(PREFIXO_NIVEL)) {
    const [slug, indice] = chave.slice(PREFIXO_NIVEL.length).split(":");
    const i = Number(indice);
    if (!MARCA.nomesDeNivel[i]) return null;
    return conquistaDeNivel(slug, i, m.cursos.find((c) => c.slug === slug)?.nome ?? null);
  }
  const r = CATALOGO.find((c) => c.chave === chave);
  if (!r) return null;
  return { chave: r.chave, titulo: r.titulo, descricao: r.descricao, icone: r.icone, nivel: r.nivel, marco: r.marco };
}

// Uma por UP ou curso fechado; sem nenhum, o card bloqueado mostra o mais adiantado
function porGrupo<T extends { completos: number; total: number }>(
  grupos: T[], ganho: (g: T) => boolean, conquista: (g: T) => Conquista, bloqueada: (g: T) => Pick<Conquista, "titulo" | "descricao">,
): ConquistaDaGaleria[] {
  const ganhos = grupos.filter(ganho).map((g) => ({ ...conquista(g), ganha: true, atual: g.total, meta: g.total }));
  if (ganhos.length > 0) return ganhos;
  const perto = grupos.filter((g) => g.total > 0).sort((a, b) => b.completos / b.total - a.completos / a.total)[0];
  return perto ? [{ ...conquista(perto), ...bloqueada(perto), ganha: false, atual: perto.completos, meta: perto.total }] : [];
}

// Card do último nível: o curso em que o aluno está mais perto dele
function cardIntegrador(m: MedidasDoAluno, gravadas: ReadonlySet<string>): ConquistaDaGaleria[] {
  const perto = m.cursos.filter((c) => c.total > 0).sort((a, b) => b.completos / b.total - a.completos / a.total)[0];
  if (!perto) return [];
  const meta = Math.ceil((LIMIARES[ULTIMO_NIVEL] * perto.total) / 100);
  const ganha = [...gravadas].some((c) => c.startsWith(PREFIXO_NIVEL) && c.endsWith(`:${ULTIMO_NIVEL}`)) || perto.completos >= meta;
  const nome = MARCA.nomesDeNivel[ULTIMO_NIVEL];
  return [{
    chave: "integrador",
    titulo: nome,
    descricao: `Llega al nivel ${nome} en ${perto.nome}.`,
    icone: "nivel",
    nivel: "hito",
    marco: true,
    ganha,
    meta,
    atual: ganha ? meta : perto.completos,
  }];
}

// Todas as conquistas do catálogo, o último nível, e as de UP e de curso completos
export function montarGaleria(m: MedidasDoAluno, gravadas: ReadonlySet<string>): ConquistaDaGaleria[] {
  const fixas = CATALOGO.map((r) => {
    const ganha = gravadas.has(r.chave) || r.medida(m) >= r.meta;
    const { medida, meta, ...conquista } = r;
    return { ...conquista, ganha, meta, atual: ganha ? meta : Math.min(medida(m), meta) };
  });
  const ups = porGrupo(
    m.ups,
    (u) => gravadas.has(PREFIXO_UP + u.chave) || upCompleta(u),
    (u) => conquistaDeUp(u.chave, u.nome),
    (u) => ({ titulo: `${nomeDoNivel("disciplina")} completa`, descricao: `Completa todos los temas de «${u.nome}».` }),
  );
  const { singular, feminino } = MARCA.niveis.curso;
  const cursos = porGrupo(
    m.cursos,
    (c) => gravadas.has(PREFIXO_CURSO + c.slug) || upCompleta(c),
    (c) => conquistaDeCurso(c.slug, c.nome),
    (c) => ({ titulo: `${singular} ${feminino ? "completa" : "completo"}`, descricao: `Completa todos los temas de ${c.nome}.` }),
  );
  return [...fixas, ...ups, ...cursos, ...cardIntegrador(m, gravadas)];
}
