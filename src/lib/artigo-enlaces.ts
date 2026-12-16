import type { JSONContent } from "@tiptap/react";

// Os dois tipos de termo marcado num artigo (ADR 0030): um leva a outro tema, o outro mostra uma definição
export type TemaEnlazado = { titulo: string; caminho: string; contexto: string };
export type TermoDefinido = { termo: string; definicao: string };

function percorrer(no: JSONContent, visita: (no: JSONContent) => void) {
  visita(no);
  no.content?.forEach((filho) => percorrer(filho, visita));
}

export function idsDosEnlaces(conteudo: JSONContent): { temas: string[]; termos: string[] } {
  const temas = new Set<string>();
  const termos = new Set<string>();
  percorrer(conteudo, (no) => {
    for (const marca of no.marks ?? []) {
      if (marca.type === "temaLink" && marca.attrs?.topicoId) temas.add(String(marca.attrs.topicoId));
      if (marca.type === "definicion" && marca.attrs?.termoId) termos.add(String(marca.attrs.termoId));
    }
  });
  return { temas: [...temas], termos: [...termos] };
}

// Marca que aponta para algo que não existe mais (tema despublicado ou excluído, termo apagado) vira texto comum
export function semEnlacesQuebrados(conteudo: JSONContent, temas: Record<string, TemaEnlazado>, termos: Record<string, TermoDefinido>): JSONContent {
  const marks = conteudo.marks?.filter((marca) => {
    if (marca.type === "temaLink") return Boolean(temas[String(marca.attrs?.topicoId)]);
    if (marca.type === "definicion") return Boolean(termos[String(marca.attrs?.termoId)]);
    return true;
  });
  return {
    ...conteudo,
    ...(conteudo.marks ? { marks } : {}),
    ...(conteudo.content ? { content: conteudo.content.map((filho) => semEnlacesQuebrados(filho, temas, termos)) } : {}),
  };
}
