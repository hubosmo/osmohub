import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { chaveDoTermo } from "@/lib/glossario-chave";
import type { ConteudoLido, TermoLido } from "@/lib/importacao/ler";
import { marcarTermo, paraHtml, paraTiptap } from "@/lib/importacao/converter";

export type PartesImportacao = { info: boolean; video: boolean; artigo: boolean; tabelas: boolean; quiz: boolean };

export function getSituacaoDoTema(topicoId: string) {
  return prisma.topico.findUnique({
    where: { id: topicoId },
    select: {
      titulo: true,
      publicado: true,
      descricao_curta: true,
      objetivo: true,
      video: { select: { descricao: true, legenda: true } },
      artigo: { select: { id: true } },
      _count: { select: { tabelas: true, quizzes: true } },
    },
  });
}

export function listarTermosDoGlossario() {
  return prisma.termo.findMany({ select: { id: true, termo: true, definicao: true } });
}

// Grava só as partes escolhidas. O tema mantém o estado de publicação e o questionário entra oculto.
export async function gravarImportacao(
  tx: Prisma.TransactionClient,
  topicoId: string,
  conteudo: ConteudoLido,
  partes: PartesImportacao,
  termos: TermoLido[],
): Promise<void> {
  const tema = await tx.topico.findUniqueOrThrow({ where: { id: topicoId }, select: { titulo: true } });
  const dados: Prisma.TopicoUpdateInput = {};

  if (partes.info) {
    if (conteudo.descricaoCurta) dados.descricao_curta = conteudo.descricaoCurta;
    if (conteudo.objetivo) dados.objetivo = paraHtml(conteudo.objetivo);
  }

  if (partes.video) {
    // Só os textos: o link e a duração do vídeo já anexado ficam como estão
    const textos = {
      ...(conteudo.videoTitulo ? { titulo: conteudo.videoTitulo } : {}),
      ...(conteudo.videoDescricao ? { descricao: paraHtml(conteudo.videoDescricao) } : {}),
      ...(conteudo.videoLegenda ? { legenda: paraHtml(conteudo.videoLegenda) } : {}),
    };
    await tx.video.upsert({
      where: { topico_id: topicoId },
      create: { topico_id: topicoId, titulo: tema.titulo, ...textos },
      update: textos,
    });
  }

  if (partes.artigo && conteudo.artigo) {
    const doc = paraTiptap(conteudo.artigo);
    const existentes = await tx.termo.findMany({ select: { id: true, termo: true } });
    const porChave = new Map(existentes.map((t) => [chaveDoTermo(t.termo), t.id]));
    // Os nomes mais longos primeiro: «célula eucariota» antes de «célula»
    for (const t of [...termos].sort((a, b) => b.termo.length - a.termo.length)) {
      const chave = chaveDoTermo(t.termo);
      let id = porChave.get(chave);
      if (!id) {
        if (!t.definicao) continue;
        id = (await tx.termo.create({ data: t, select: { id: true } })).id;
        porChave.set(chave, id);
      }
      marcarTermo(doc, t.termo, id);
    }
    const content = doc as Prisma.InputJsonObject;
    const tempo_leitura_min = Math.max(1, Math.round(conteudo.artigo.split(/\s+/).length / 200));
    await tx.artigo.upsert({
      where: { topico_id: topicoId },
      create: { topico_id: topicoId, titulo: tema.titulo, content, tempo_leitura_min },
      update: { content, tempo_leitura_min },
    });
    dados.artigo_ativo = true;
  }

  if (partes.tabelas && conteudo.tabelas.length) {
    await tx.tabelaTopico.deleteMany({ where: { topico_id: topicoId } });
    for (const [ordem, t] of conteudo.tabelas.entries()) {
      await tx.tabelaTopico.create({
        data: {
          topico_id: topicoId, titulo: t.titulo, tipo: t.tipo, ordem, cabecalhos: t.cabecalhos,
          linhas: { create: t.linhas.map(([categoria, texto = "", ...extras], i) => ({ categoria, conteudo: texto, valores_extra: extras, ordem: i })) },
        },
      });
    }
    dados.tabelas_ativo = true;
  }

  if (partes.quiz && conteudo.questoes.length) {
    const quiz = await tx.quiz.create({
      data: {
        titulo: tema.titulo,
        descricao: conteudo.quizDescricao,
        publicado: false,
        questoes: {
          create: conteudo.questoes.map(({ opcoes, ...q }, ordem) => ({
            ...q, ordem, opcoes: { create: opcoes.map((o, i) => ({ ...o, ordem: i })) },
          })),
        },
      },
      select: { id: true },
    });
    // O questionário anterior só é desvinculado: continua na biblioteca, com as tentativas dos alunos
    await tx.topicoQuiz.deleteMany({ where: { topico_id: topicoId } });
    await tx.topicoQuiz.create({ data: { topico_id: topicoId, quiz_id: quiz.id } });
  }

  if (Object.keys(dados).length) await tx.topico.update({ where: { id: topicoId }, data: dados });
}

export async function importarNoTema(topicoId: string, conteudo: ConteudoLido, partes: PartesImportacao, termos: TermoLido[]): Promise<void> {
  await prisma.$transaction((tx) => gravarImportacao(tx, topicoId, conteudo, partes, termos), { timeout: 60_000 });
}
