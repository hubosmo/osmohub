// Catálogo das conquistas do aluno (ADR 0048). Fica no código, sem cadastro no admin, e vale para as duas marcas.
// Módulo puro: usado no servidor (o que foi alcançado) e no cliente (só os tipos).
import { MARCA, nomeDoNivel } from "@/lib/brand";
import { VISUAL_DO_NIVEL, indicePorTemas } from "@/lib/niveis-aluno";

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
];

const PREFIXO_UP = "up:";
const PREFIXO_NIVEL = "nivel:";

const upCompleta = (u: MedidasDoAluno["ups"][number]) => u.total > 0 && u.completos >= u.total;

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

// Subida de nível num curso. O primeiro nível é o de entrada e não se comemora.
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
    ...m.cursos.flatMap((c) =>
      Array.from({ length: indicePorTemas(c.completos, c.total) }, (_, i) => `${PREFIXO_NIVEL}${c.slug}:${i + 1}`),
    ),
  ];
}

// Textos de uma chave gravada. null = conquista que saiu do catálogo
export function conquistaPorChave(chave: string, m: Pick<MedidasDoAluno, "ups" | "cursos">): Conquista | null {
  if (chave.startsWith(PREFIXO_UP)) {
    const id = chave.slice(PREFIXO_UP.length);
    return conquistaDeUp(id, m.ups.find((u) => u.chave === id)?.nome ?? null);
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

// Todas as conquistas do catálogo, mais uma por UP completa. Os níveis ficam no cartão de nível, não aqui.
export function montarGaleria(m: MedidasDoAluno, gravadas: ReadonlySet<string>): ConquistaDaGaleria[] {
  const fixas = CATALOGO.map((r) => {
    const ganha = gravadas.has(r.chave) || r.medida(m) >= r.meta;
    const { medida, meta, ...conquista } = r;
    return { ...conquista, ganha, meta, atual: ganha ? meta : Math.min(medida(m), meta) };
  });
  const ups = m.ups.filter((u) => gravadas.has(PREFIXO_UP + u.chave) || upCompleta(u))
    .map((u) => ({ ...conquistaDeUp(u.chave, u.nome), ganha: true, atual: u.total, meta: u.total }));
  if (ups.length > 0) return [...fixas, ...ups];

  // Nenhuma UP fechada: o card bloqueado mostra a mais adiantada
  const perto = [...m.ups].sort((a, b) => b.completos / (b.total || 1) - a.completos / (a.total || 1))[0];
  if (!perto) return fixas;
  const bloqueada = { ...conquistaDeUp(perto.chave, null), titulo: `${nomeDoNivel("disciplina")} completa`, descricao: `Completa todos los temas de «${perto.nome}».` };
  return [...fixas, { ...bloqueada, ganha: false, atual: perto.completos, meta: perto.total }];
}
