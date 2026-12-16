"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/admin";
import { getSituacaoDoTema, importarNoTema, listarTermosDoGlossario, type PartesImportacao } from "@/lib/db/importacao";
import { chaveDoTermo } from "@/lib/glossario-chave";
import { lerConteudo, type ConteudoLido } from "@/lib/importacao/ler";
import { marcarTermo, paraTiptap } from "@/lib/importacao/converter";

export type ParteImportavel = keyof PartesImportacao;
export type TermoNaPrevia = { termo: string; definicao: string; jaExiste: boolean; sugerido: boolean };
export type PreviaImportacao = {
  publicado: boolean;
  partes: { id: ParteImportavel; rotulo: string; detalhe: string; jaTem: boolean }[];
  termos: TermoNaPrevia[];
  avisos: string[];
};
type Falha = { ok: false; erro: string };

// Termos da resposta (marcados) e outros do glossário que aparecem no artigo (desmarcados: o sentido pode ser outro)
async function termosDaPrevia(conteudo: ConteudoLido): Promise<TermoNaPrevia[]> {
  if (!conteudo.artigo) return [];
  const glossario = await listarTermosDoGlossario();
  const porChave = new Map(glossario.map((t) => [chaveDoTermo(t.termo), t]));
  const doc = paraTiptap(conteudo.artigo);
  const aparece = (termo: string): boolean => marcarTermo(structuredClone(doc), termo, "previa");

  const sugeridos = conteudo.termos.filter((t) => aparece(t.termo)).map((t) => {
    const igual = porChave.get(chaveDoTermo(t.termo));
    return { termo: t.termo, definicao: igual?.definicao ?? t.definicao, jaExiste: !!igual, sugerido: true };
  });
  const usadas = new Set(conteudo.termos.map((t) => chaveDoTermo(t.termo)));
  const outros = glossario
    .filter((t) => !usadas.has(chaveDoTermo(t.termo)) && aparece(t.termo))
    .map((t) => ({ termo: t.termo, definicao: t.definicao, jaExiste: true, sugerido: false }));
  return [...sugeridos, ...outros];
}

export async function revisarImportacao(topicoId: string, texto: string): Promise<{ ok: true; previa: PreviaImportacao } | Falha> {
  await requireAdmin();
  const tema = await getSituacaoDoTema(topicoId);
  if (!tema) return { ok: false, erro: "Tema no encontrado." };
  const c = lerConteudo(texto);

  const textosDoVideo = [c.videoTitulo && "título", c.videoDescricao && "descripción", c.videoLegenda && "leyenda"].filter(Boolean);
  const textosDaInfo = [c.descricaoCurta && "descripción corta", c.objetivo && "objetivo"].filter(Boolean);
  const partes: PreviaImportacao["partes"] = [];
  if (textosDaInfo.length) partes.push({ id: "info", rotulo: "Información básica", detalhe: textosDaInfo.join(", "), jaTem: !!(tema.descricao_curta || tema.objetivo) });
  if (textosDoVideo.length) partes.push({ id: "video", rotulo: "Textos del video", detalhe: textosDoVideo.join(", "), jaTem: !!(tema.video?.descricao || tema.video?.legenda) });
  if (c.artigo) partes.push({ id: "artigo", rotulo: "Artículo", detalhe: `${c.artigo.split(/\s+/).length} palabras`, jaTem: !!tema.artigo });
  if (c.tabelas.length) partes.push({ id: "tabelas", rotulo: "Tablas", detalhe: c.tabelas.map((t) => t.titulo).join(", "), jaTem: tema._count.tabelas > 0 });
  if (c.questoes.length) {
    const vf = c.questoes.filter((q) => q.tipo === "VERDADEIRO_FALSO").length;
    const grupos = [...new Set(c.questoes.flatMap((q) => q.termo ?? []))];
    partes.push({
      id: "quiz", rotulo: "Cuestionario",
      detalhe: `${c.questoes.length} preguntas (${c.questoes.length - vf} de opción múltiple, ${vf} de verdadero o falso)${grupos.length ? ` · ${grupos.join(", ")}` : ""}`,
      jaTem: tema._count.quizzes > 0,
    });
  }
  if (!partes.length) {
    return { ok: false, erro: "No reconocí ninguna parte. Pega la respuesta completa de la IA, con los títulos que pide el prompt." };
  }
  return { ok: true, previa: { publicado: tema.publicado, partes, termos: await termosDaPrevia(c), avisos: c.avisos } };
}

export async function importarConteudo(
  topicoId: string,
  texto: string,
  partes: PartesImportacao,
  nomesDosTermos: string[],
): Promise<{ ok: true } | Falha> {
  await requireAdmin();
  try {
    const conteudo = lerConteudo(texto);
    // O texto é lido de novo aqui: do navegador só vêm as escolhas
    const escolhidos = new Set(nomesDosTermos);
    const termos = (await termosDaPrevia(conteudo)).filter((t) => escolhidos.has(t.termo));
    await importarNoTema(topicoId, conteudo, partes, termos.map(({ termo, definicao }) => ({ termo, definicao })));
  } catch (e) {
    console.error("[importarConteudo]", topicoId, e);
    return { ok: false, erro: "No se pudo importar. No se guardó nada." };
  }
  revalidatePath("/admin", "layout");
  revalidatePath("/cursos", "layout");
  return { ok: true };
}
