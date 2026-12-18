import { prisma } from "./prisma";

// Matéria que o admin pode copiar (cor e fundos) ao criar uma matéria nova ou completar uma existente.
export type MateriaImportavel = { id: string; nome: string; up: string; curso: string; cor: string | null; fundos: number };

const plano = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

// Uma entrada por matéria: entre as de mesmo nome do mesmo curso vale a primeira cadastrada (menor UP, depois a ordem
// dentro da UP) que tenha algo para copiar. Assim «Biología» aparece uma vez só, mesmo existindo em várias UPs.
// `excluirAreaId` é a matéria que está recebendo a cópia: ela nunca é a fonte.
export async function buscarMateriasImportaveis(busca: string, excluirAreaId?: string): Promise<MateriaImportavel[]> {
  const chave = plano(busca);
  if (chave.length < 2) return [];

  const areas = await prisma.area.findMany({
    select: {
      id: true, nome: true, ordem: true, cor_destaque: true,
      fundo_url: true, fundo_url_light: true, fundo_mobile_url: true, fundo_mobile_url_light: true,
      disciplina: { select: { nome: true, ordem: true, curso: { select: { id: true, nome: true, ordem: true } } } },
    },
  });

  const candidatas = areas
    .filter((a) => plano(a.nome).includes(chave))
    .sort((a, b) =>
      a.disciplina.curso.ordem - b.disciplina.curso.ordem || a.disciplina.ordem - b.disciplina.ordem || a.ordem - b.ordem)
    .map((a) => ({ a, fundos: [a.fundo_url, a.fundo_url_light, a.fundo_mobile_url, a.fundo_mobile_url_light].filter(Boolean).length }));

  const porNome = new Map<string, MateriaImportavel>();
  for (const { a, fundos } of candidatas) {
    if (a.id === excluirAreaId || (!a.cor_destaque && fundos === 0)) continue;
    const grupo = `${a.disciplina.curso.id}|${plano(a.nome)}`;
    if (porNome.has(grupo)) continue;
    porNome.set(grupo, { id: a.id, nome: a.nome, up: a.disciplina.nome, curso: a.disciplina.curso.nome, cor: a.cor_destaque, fundos });
  }
  return [...porNome.values()].slice(0, 8);
}
