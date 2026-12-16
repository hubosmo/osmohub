import { Mark, mergeAttributes } from "@tiptap/react";

// Marcas de termo do artigo (ADR 0030). Guardam a identidade (id), não o endereço: renomear o tema não quebra o link.
// A diferença entre as duas é o traço e o ícone, não só a cor (.enlace-tema e .enlace-definicion em globals.css)
function marcaDeEnlace(nome: string, atributo: string, data: string, classe: string) {
  return Mark.create({
    name: nome,
    inclusive: false,
    excludes: "temaLink definicion link",
    addAttributes() {
      return {
        [atributo]: {
          default: null,
          parseHTML: (el: HTMLElement) => el.getAttribute(data),
          renderHTML: (attrs: Record<string, string>) => ({ [data]: attrs[atributo] }),
        },
      };
    },
    parseHTML: () => [{ tag: `span[${data}]` }],
    renderHTML: ({ HTMLAttributes }) => ["span", mergeAttributes(HTMLAttributes, { class: classe, role: "button", tabindex: "0" }), 0],
  });
}

export const TemaLink = marcaDeEnlace("temaLink", "topicoId", "data-tema", "enlace-tema");
export const Definicion = marcaDeEnlace("definicion", "termoId", "data-termo", "enlace-definicion");
