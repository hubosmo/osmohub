import type { JSONContent } from "@tiptap/react";

type Marca = { type: string; attrs?: Record<string, string> };

const MARCAS: Record<string, string> = { STRONG: "bold", B: "bold", EM: "italic", I: "italic", U: "underline", S: "strike", DEL: "strike" };

function inline(no: Node, marcas: Marca[]): JSONContent[] {
  if (no.nodeType === Node.TEXT_NODE) {
    const texto = no.textContent ?? "";
    return texto ? [{ type: "text", text: texto, ...(marcas.length ? { marks: marcas } : {}) }] : [];
  }
  if (!(no instanceof Element)) return [];
  if (no.tagName === "BR") return [{ type: "hardBreak" }];
  const marca = MARCAS[no.tagName];
  const proximas = marca ? [...marcas, { type: marca }] : marcas;
  return [...no.childNodes].flatMap((f) => inline(f, proximas));
}

function bloco(no: Node): JSONContent[] {
  if (no.nodeType === Node.TEXT_NODE) {
    return no.textContent?.trim() ? [{ type: "paragraph", content: inline(no, []) }] : [];
  }
  if (!(no instanceof Element)) return [];
  if (no.tagName === "UL" || no.tagName === "OL") {
    const itens = [...no.children].filter((c) => c.tagName === "LI").map((li) => ({
      type: "listItem",
      // O texto do item pode vir solto ou dentro de <p>
      content: li.querySelector("p")
        ? [...li.childNodes].flatMap(bloco)
        : [{ type: "paragraph", content: [...li.childNodes].flatMap((f) => inline(f, [])) }],
    }));
    return [{ type: no.tagName === "UL" ? "bulletList" : "orderedList", content: itens }];
  }
  return [{ type: "paragraph", content: inline(no, []) }];
}

// O objetivo do tema é guardado em HTML (ou texto simples): vira o mesmo formato do artigo, para usar o mesmo desenhista
export function htmlParaBlocos(html: string): JSONContent {
  const doc = new DOMParser().parseFromString(`<html><body>${html}</body></html>`, "text/html");
  return { type: "doc", content: [...doc.body.childNodes].flatMap(bloco) };
}
