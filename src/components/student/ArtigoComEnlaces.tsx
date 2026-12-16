import type { JSONContent } from "@tiptap/react";
import { ArtigoRenderer } from "@/components/editor/ArtigoRenderer";
import type { ContextoDoArtigo } from "@/components/editor/PopupDeEnlace";
import { idsDosEnlaces, semEnlacesQuebrados } from "@/lib/artigo-enlaces";
import { getTemasEnlazados, getTermosPorIds } from "@/lib/db/glossario";

// Busca no servidor o destino dos termos marcados. Artigo sem marcas não consulta nada
export async function ArtigoComEnlaces({ content, contexto }: { content: JSONContent; contexto: ContextoDoArtigo }) {
  const ids = idsDosEnlaces(content);
  const [temas, termos] = await Promise.all([getTemasEnlazados(ids.temas), getTermosPorIds(ids.termos)]);
  return <ArtigoRenderer content={semEnlacesQuebrados(content, temas, termos)} temas={temas} termos={termos} contexto={contexto} />;
}
