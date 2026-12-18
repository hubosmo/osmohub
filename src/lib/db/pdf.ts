import { prisma } from "./prisma";
import type { JSONContent } from "@tiptap/react";
import { idsDosEnlaces } from "@/lib/artigo-enlaces";
import { MAXIMO_TEMAS_PDF, type AlunoPdf, type ArvorePdf, type DadosPdfTema } from "@/lib/pdf/tipos";

const COR_VALIDA = /^#[0-9a-fA-F]{6}$/;

// Nome e e-mail do aluno para o PDF; sem nome salvo, usa a parte do e-mail antes do @
export async function getAlunoParaPdf(usuarioId: string, emailDaSessao: string, nomeDaSessao: string | null): Promise<AlunoPdf> {
  const u = await prisma.user.findUnique({ where: { id: usuarioId }, select: { nome: true, email: true } }).catch(() => null);
  const email = u?.email ?? emailDaSessao;
  return { nome: u?.nome?.trim() || nomeDaSessao?.trim() || email.split("@")[0], email };
}

// Temas publicados que têm algo para pôr no PDF (objetivo, artigo ligado ou tablas ligadas)
export async function getArvoreParaPdf(): Promise<ArvorePdf> {
  const cursos = await prisma.curso.findMany({
    where: { publicado: true },
    orderBy: [{ ordem: "asc" }, { criado_em: "asc" }],
    select: {
      id: true,
      nome: true,
      disciplinas: {
        where: { publicado: true },
        orderBy: [{ ordem: "asc" }, { criado_em: "asc" }],
        select: {
          id: true,
          nome: true,
          areas: {
            where: { publicado: true },
            orderBy: [{ ordem: "asc" }, { criado_em: "asc" }],
            select: {
              id: true,
              nome: true,
              topicos: {
                where: { publicado: true },
                orderBy: [{ ordem: "asc" }, { criado_em: "asc" }],
                select: { id: true, titulo: true, objetivo: true, artigo_ativo: true, tabelas_ativo: true, artigo: { select: { id: true } }, _count: { select: { tabelas: true } } },
              },
            },
          },
        },
      },
    },
  });

  return cursos
    .map((c) => ({
      id: c.id,
      nome: c.nome,
      disciplinas: c.disciplinas
        .map((d) => ({
          id: d.id,
          nome: d.nome,
          areas: d.areas
            .map((a) => ({
              id: a.id,
              nome: a.nome,
              topicos: a.topicos
                .filter((t) => !!t.objetivo || (t.artigo_ativo && !!t.artigo) || (t.tabelas_ativo && t._count.tabelas > 0))
                .map((t) => ({ id: t.id, titulo: t.titulo })),
            }))
            .filter((a) => a.topicos.length > 0),
        }))
        .filter((d) => d.areas.length > 0),
    }))
    .filter((c) => c.disciplinas.length > 0);
}

// Conteúdo dos temas escolhidos, na ordem do conteúdo (curso, UP, área, tema) e não na ordem em que chegaram os ids.
// Só temas publicados; artigo e tablas só se estiverem ligados no tema.
export async function getDadosPdfTemas(ids: string[]): Promise<DadosPdfTema[]> {
  const unicos = [...new Set(ids)].slice(0, MAXIMO_TEMAS_PDF);
  if (unicos.length === 0) return [];
  const temas = await prisma.topico.findMany({
    where: { id: { in: unicos }, publicado: true },
    select: {
      id: true,
      titulo: true,
      descricao_curta: true,
      objetivo: true,
      artigo_ativo: true,
      tabelas_ativo: true,
      artigo: { select: { content: true } },
      tabelas: {
        orderBy: { ordem: "asc" },
        select: {
          titulo: true,
          cabecalhos: true,
          linhas: { orderBy: { ordem: "asc" }, select: { categoria: true, conteudo: true, valores_extra: true } },
        },
      },
      area: {
        select: {
          id: true,
          nome: true,
          descricao: true,
          cor_destaque: true,
          fundo_url: true,
          fundo_url_light: true,
          fundo_mobile_url: true,
          fundo_mobile_url_light: true,
          disciplina: {
            select: {
              id: true,
              nome: true,
              cor_destaque: true,
              curso: { select: { nome: true, descricao: true, fundo_url: true, fundo_url_light: true, fundo_mobile_url: true, fundo_mobile_url_light: true } },
            },
          },
        },
      },
    },
  });

  const texto = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
  // A mesma ordem da árvore que o aluno vê (curso, UP, área, tema): áreas com a mesma «ordem» ficariam misturadas
  const posicao = new Map<string, number>();
  for (const c of await getArvoreParaPdf()) for (const d of c.disciplinas) for (const a of d.areas) for (const t of a.topicos) posicao.set(t.id, posicao.size);
  const ordenados = temas.sort((x, y) => (posicao.get(x.id) ?? Infinity) - (posicao.get(y.id) ?? Infinity));

  // Termos do glossário marcados nos artigos, buscados de uma vez
  const idsDosTermos = new Set<string>();
  const termosDoTema = new Map<string, string[]>();
  for (const t of ordenados) {
    const ids = t.artigo_ativo && t.artigo ? idsDosEnlaces(t.artigo.content as JSONContent).termos : [];
    termosDoTema.set(t.id, ids);
    for (const i of ids) idsDosTermos.add(i);
  }
  const termos = idsDosTermos.size > 0 ? await prisma.termo.findMany({ where: { id: { in: [...idsDosTermos] } }, select: { id: true, termo: true, definicao: true } }) : [];
  const termoPorId = new Map(termos.map((x) => [x.id, { termo: x.termo, definicao: x.definicao }]));
  const urls = (...v: (string | null)[]) => v.filter((u): u is string => !!u);

  return ordenados.map((t) => {
    const { area } = t;
    const cor = [area.cor_destaque, area.disciplina.cor_destaque].find((c): c is string => !!c && COR_VALIDA.test(c)) ?? null;
    return {
      id: t.id,
      titulo: t.titulo,
      descricaoCurta: t.descricao_curta,
      objetivo: t.objetivo,
      artigo: t.artigo_ativo && t.artigo ? (t.artigo.content as JSONContent) : null,
      tabelas: t.tabelas_ativo
        ? t.tabelas.map((tb) => ({
            titulo: tb.titulo,
            cabecalhos: texto(tb.cabecalhos),
            linhas: tb.linhas.map((l) => ({ categoria: l.categoria, conteudo: l.conteudo, extras: texto(l.valores_extra) })),
          }))
        : [],
      areaId: area.id,
      area: area.nome,
      areaDescricao: area.descricao,
      disciplinaId: area.disciplina.id,
      disciplina: area.disciplina.nome,
      curso: area.disciplina.curso.nome,
      corDestaque: cor,
      corDisciplina: area.disciplina.cor_destaque && COR_VALIDA.test(area.disciplina.cor_destaque) ? area.disciplina.cor_destaque : null,
      // Claros: o mobile primeiro (vertical, como a folha), depois o de PC; o da matéria antes do do curso
      fundosClaros: urls(area.fundo_mobile_url_light, area.fundo_url_light, area.disciplina.curso.fundo_mobile_url_light, area.disciplina.curso.fundo_url_light),
      fundosClarosCurso: urls(area.disciplina.curso.fundo_mobile_url_light, area.disciplina.curso.fundo_url_light),
      fundosCapaArea: urls(area.fundo_mobile_url, area.fundo_url, area.disciplina.curso.fundo_mobile_url, area.disciplina.curso.fundo_url),
      fundosCapaCurso: urls(area.disciplina.curso.fundo_mobile_url, area.disciplina.curso.fundo_url),
      cursoDescricao: area.disciplina.curso.descricao?.trim() || null,
      termos: (termosDoTema.get(t.id) ?? []).flatMap((i) => termoPorId.get(i) ?? []),
    };
  });
}
