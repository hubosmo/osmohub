import { prisma } from "./prisma";

// Dos caminhos recebidos (dentro do bucket «capas»), devolve os que ainda são usados por alguma imagem de questão,
// de opção, de capa de quiz, do atlas ou do texto de um artigo. Serve para só apagar do Storage o que ninguém usa mais:
// a galeria do painel deixa reaproveitar a mesma imagem em vários lugares.
export async function caminhosEmUso(caminhos: string[]): Promise<Set<string>> {
  const emUso = new Set<string>();
  for (const caminho of caminhos) {
    const [opcao, questao, quiz, atlas, artigo] = await Promise.all([
      prisma.opcao.findFirst({ where: { imagem_url: { contains: caminho } }, select: { id: true } }),
      prisma.questao.findFirst({ where: { imagem_url: { contains: caminho } }, select: { id: true } }),
      prisma.quiz.findFirst({ where: { capa_url: { contains: caminho } }, select: { id: true } }),
      prisma.imagemTopico.findFirst({ where: { url: { contains: caminho } }, select: { id: true } }),
      prisma.$queryRaw<{ id: string }[]>`SELECT id FROM artigos WHERE content::text LIKE ${`%${caminho}%`} LIMIT 1`,
    ]);
    if (opcao || questao || quiz || atlas || artigo.length > 0) emUso.add(caminho);
  }
  return emUso;
}
