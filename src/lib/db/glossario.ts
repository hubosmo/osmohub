import { prisma } from "./prisma";
import { semAcento } from "@/lib/busca-topicos";
import { chaveDoTermo, termoCombina } from "@/lib/glossario-chave";
import { idsDosEnlaces, type TemaEnlazado, type TermoDefinido } from "@/lib/artigo-enlaces";
import type { JSONContent } from "@tiptap/react";

const LIMITE_RESULTADOS = 8;

const CAMINHO = {
  select: {
    id: true,
    titulo: true,
    slug: true,
    publicado: true,
    area: { select: { slug: true, nome: true, publicado: true, disciplina: { select: { slug: true, nome: true, publicado: true, curso: { select: { slug: true, publicado: true } } } } } },
  },
} as const;

// Temas que o aluno consegue abrir: publicados em todos os níveis
export async function getTemasEnlazados(ids: string[]): Promise<Record<string, TemaEnlazado>> {
  if (ids.length === 0) return {};
  const temas = await prisma.topico.findMany({
    where: { id: { in: ids }, publicado: true, area: { publicado: true, disciplina: { publicado: true, curso: { publicado: true } } } },
    ...CAMINHO,
  });
  return Object.fromEntries(temas.map((t) => [t.id, {
    titulo: t.titulo,
    caminho: `/cursos/${t.area.disciplina.curso.slug}/${t.area.disciplina.slug}/${t.area.slug}/${t.slug}`,
    contexto: `${t.area.disciplina.nome} · ${t.area.nome}`,
  }]));
}

export async function getTermosPorIds(ids: string[]): Promise<Record<string, TermoDefinido>> {
  if (ids.length === 0) return {};
  const termos = await prisma.termo.findMany({ where: { id: { in: ids } }, select: { id: true, termo: true, definicao: true } });
  return Object.fromEntries(termos.map((t) => [t.id, { termo: t.termo, definicao: t.definicao }]));
}

export type TemaParaEnlazar = { id: string; titulo: string; contexto: string; publicado: boolean };

// Busca do editor (admin): inclui temas ainda em rascunho, avisando
export async function buscarTemasParaEnlazar(busca: string): Promise<TemaParaEnlazar[]> {
  const temas = await prisma.topico.findMany({ orderBy: { titulo: "asc" }, ...CAMINHO });
  const alvo = semAcento(busca).trim();
  return temas
    .filter((t) => semAcento(t.titulo).includes(alvo))
    .slice(0, LIMITE_RESULTADOS)
    .map((t) => ({ id: t.id, titulo: t.titulo, contexto: `${t.area.disciplina.nome} · ${t.area.nome}`, publicado: t.publicado }));
}

export type TermoDoGlossario = { id: string; termo: string; definicao: string };

// O termo já marcado (idAtual) vem primeiro, mesmo que não bata com a busca
export async function buscarTermos(busca: string, idAtual?: string): Promise<TermoDoGlossario[]> {
  const termos = await prisma.termo.findMany({ orderBy: { termo: "asc" }, select: { id: true, termo: true, definicao: true } });
  const chave = chaveDoTermo(busca);
  const atual = termos.filter((t) => t.id === idAtual);
  const outros = termos
    .filter((t) => t.id !== idAtual && termoCombina(t.termo, busca))
    // O mesmo termo vem antes dos que só contêm as palavras
    .sort((a, b) => Number(chaveDoTermo(b.termo) === chave) - Number(chaveDoTermo(a.termo) === chave));
  return [...atual, ...outros].slice(0, LIMITE_RESULTADOS);
}

// Com id, atualiza aquele termo (inclusive o nome). Sem id, um nome que já existe (sem diferenciar acento,
// maiúsculas ou plural) é reaproveitado, mantendo a grafia gravada; senão cria
export async function salvarTermoNoGlossario({ id, termo, definicao }: { id?: string; termo: string; definicao: string }): Promise<string> {
  if (id) return (await prisma.termo.update({ where: { id }, data: { termo, definicao }, select: { id: true } })).id;
  const chave = chaveDoTermo(termo);
  const igual = (await prisma.termo.findMany({ select: { id: true, termo: true } })).find((t) => chaveDoTermo(t.termo) === chave);
  const salvo = igual
    ? await prisma.termo.update({ where: { id: igual.id }, data: { definicao }, select: { id: true } })
    : await prisma.termo.create({ data: { termo, definicao }, select: { id: true } });
  return salvo.id;
}

export type TermoComUso = TermoDoGlossario & { artigos: string[] };

// Tela do glossário no admin: cada termo com os temas cujo artigo o marca
export async function listarGlossarioAdmin(): Promise<TermoComUso[]> {
  const [termos, artigos] = await Promise.all([
    prisma.termo.findMany({ select: { id: true, termo: true, definicao: true } }),
    prisma.artigo.findMany({ select: { content: true, topico: { select: { titulo: true } } } }),
  ]);
  const usos = new Map<string, string[]>();
  for (const artigo of artigos) {
    for (const id of idsDosEnlaces(artigo.content as JSONContent).termos) usos.set(id, [...(usos.get(id) ?? []), artigo.topico.titulo]);
  }
  return termos
    .map((t) => ({ ...t, artigos: usos.get(t.id) ?? [] }))
    .sort((a, b) => a.termo.localeCompare(b.termo, "es"));
}

// Outro termo com o mesmo nome (sem contar acento, maiúsculas e plural), para não duplicar
export async function getTermoIgual(termo: string, ignorarId?: string): Promise<string | null> {
  const chave = chaveDoTermo(termo);
  const termos = await prisma.termo.findMany({ select: { id: true, termo: true } });
  return termos.find((t) => t.id !== ignorarId && chaveDoTermo(t.termo) === chave)?.termo ?? null;
}

// A marca fica no artigo, mas sem o termo vira texto comum (semEnlacesQuebrados)
export async function excluirTermoDoGlossario(id: string): Promise<void> {
  await prisma.termo.delete({ where: { id } });
}
