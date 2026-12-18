import { prisma } from "./prisma";
import type { JSONContent } from "@tiptap/react";
import type { DadosPdfTema } from "@/lib/pdf/tipos";

const COR_VALIDA = /^#[0-9a-fA-F]{6}$/;

// Conteúdo de um tema publicado para montar o PDF: só as partes que o aluno vê (artigo e tabelas ligados)
export async function getDadosPdfTema(topicoId: string): Promise<DadosPdfTema | null> {
  const t = await prisma.topico.findFirst({
    where: { id: topicoId, publicado: true },
    select: {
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
          nome: true,
          cor_destaque: true,
          fundo_url_light: true,
          disciplina: {
            select: {
              nome: true,
              cor_destaque: true,
              curso: { select: { nome: true, fundo_url_light: true } },
            },
          },
        },
      },
    },
  });
  if (!t) return null;

  const { area } = t;
  const texto = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
  const cor = [area.cor_destaque, area.disciplina.cor_destaque].find((c): c is string => !!c && COR_VALIDA.test(c)) ?? null;

  return {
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
    area: area.nome,
    disciplina: area.disciplina.nome,
    curso: area.disciplina.curso.nome,
    corDestaque: cor,
    fundosClaros: [area.fundo_url_light, area.disciplina.curso.fundo_url_light].filter((u): u is string => !!u),
  };
}
