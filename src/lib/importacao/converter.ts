// Transforma o texto simples da importação no formato de cada campo (HTML e Tiptap) e marca o glossário
import type { JSONContent } from "@tiptap/react";

const PEDACOS = /(\*\*\*.+?\*\*\*|\*\*.+?\*\*|\*.+?\*)/;
const ITEM = /^\s*(?:[-*]|\d+[.)])\s+/;
const NUMERADO = /^\s*\d+[.)]\s+/;

type Bloco = { tipo: "titulo"; nivel: 2 | 3; texto: string } | { tipo: "lista"; numerada: boolean; itens: string[] } | { tipo: "paragrafo"; texto: string };

// Linha a linha, porque a IA nem sempre separa título, parágrafo e lista com uma linha em branco
function emBlocos(texto: string): Bloco[] {
  const blocos: Bloco[] = [];
  let aberto = false;
  for (const linha of texto.split("\n")) {
    const l = linha.trim();
    const anterior = blocos[blocos.length - 1];
    const titulo = l.match(/^(#{1,6})\s+(.+)$/);
    if (!l) {
      aberto = false;
    } else if (titulo) {
      blocos.push({ tipo: "titulo", nivel: titulo[1].length > 3 ? 3 : 2, texto: titulo[2] });
      aberto = false;
    } else if (ITEM.test(l)) {
      const numerada = NUMERADO.test(l);
      const item = l.replace(ITEM, "");
      // Uma linha em branco entre itens não começa outra lista
      if (anterior?.tipo === "lista" && anterior.numerada === numerada) anterior.itens.push(item);
      else blocos.push({ tipo: "lista", numerada, itens: [item] });
      aberto = true;
    } else if (aberto && anterior?.tipo === "paragrafo") {
      anterior.texto += ` ${l}`;
    } else {
      blocos.push({ tipo: "paragrafo", texto: l });
      aberto = true;
    }
  }
  return blocos;
}

function inline(texto: string): { texto: string; negrito: boolean; italico: boolean }[] {
  return texto.split(PEDACOS).filter(Boolean).map((p) => {
    const n = p.length > 6 && p.startsWith("***") ? 3 : p.length > 4 && p.startsWith("**") ? 2 : p.length > 2 && p.startsWith("*") && p.endsWith("*") ? 1 : 0;
    return { texto: p.slice(n, p.length - n), negrito: n >= 2, italico: n === 1 || n === 3 };
  });
}

const escapar = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const inlineHtml = (texto: string): string =>
  inline(texto).map((p) => {
    let h = escapar(p.texto);
    if (p.italico) h = `<em>${h}</em>`;
    return p.negrito ? `<strong>${h}</strong>` : h;
  }).join("");

export function paraHtml(texto: string): string {
  return emBlocos(texto).map((b) => {
    if (b.tipo === "lista") {
      const tag = b.numerada ? "ol" : "ul";
      return `<${tag}>${b.itens.map((i) => `<li><p>${inlineHtml(i)}</p></li>`).join("")}</${tag}>`;
    }
    return b.tipo === "titulo" ? `<p><strong>${inlineHtml(b.texto)}</strong></p>` : `<p>${inlineHtml(b.texto)}</p>`;
  }).join("");
}

function nosDeTexto(texto: string): JSONContent[] {
  return inline(texto).map((p) => {
    const marks = [...(p.negrito ? [{ type: "bold" }] : []), ...(p.italico ? [{ type: "italic" }] : [])];
    return { type: "text", text: p.texto, ...(marks.length ? { marks } : {}) };
  });
}

const paragrafo = (texto: string): JSONContent => ({ type: "paragraph", content: nosDeTexto(texto) });

export function paraTiptap(texto: string): JSONContent {
  return {
    type: "doc",
    content: emBlocos(texto).map((b) => {
      if (b.tipo === "titulo") return { type: "heading", attrs: { level: b.nivel }, content: nosDeTexto(b.texto) };
      if (b.tipo === "lista") {
        return { type: b.numerada ? "orderedList" : "bulletList", content: b.itens.map((i) => ({ type: "listItem", content: [paragrafo(i)] })) };
      }
      return paragrafo(b.texto);
    }),
  };
}

// Sem acento e sem maiúsculas, letra por letra, para o índice continuar valendo no texto original
const plano = (s: string): string => Array.from(s, (c) => (c === "ñ" || c === "Ñ" ? "ñ" : c.normalize("NFD")[0].toLowerCase())).join("");

function padraoDoTermo(termo: string): RegExp {
  const palavras = plano(termo.normalize("NFC").replace(/\(.*?\)/g, "")).split(/\s+/).filter(Boolean).map((p) => {
    const base = p.length > 3 ? p.replace(/(es|s)$/, "") : p;
    const escapada = base.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return p.length > 2 ? `${escapada}(?:es|s)?` : escapada;
  });
  return new RegExp(`(?<![\\p{L}\\p{N}])${palavras.join("\\s+")}(?![\\p{L}\\p{N}])`, "u");
}

// Marca a primeira vez que o termo aparece no corpo do texto (títulos ficam de fora). Altera `no`.
export function marcarTermo(no: JSONContent, termo: string, termoId: string): boolean {
  const padrao = padraoDoTermo(termo);
  const visitar = (atual: JSONContent): boolean => {
    if (atual.type === "heading" || !atual.content) return false;
    for (let i = 0; i < atual.content.length; i++) {
      const filho = atual.content[i];
      if (filho.type !== "text") {
        if (visitar(filho)) return true;
        continue;
      }
      if (!filho.text || filho.marks?.some((m) => m.type === "definicion")) continue;
      const original = filho.text.normalize("NFC");
      const achado = padrao.exec(plano(original));
      if (!achado) continue;
      const fim = achado.index + achado[0].length;
      const partes = [original.slice(0, achado.index), original.slice(achado.index, fim), original.slice(fim)].map((text, j) => ({
        ...filho,
        text,
        ...(j === 1 ? { marks: [...(filho.marks ?? []), { type: "definicion", attrs: { termoId } }] } : {}),
      }));
      atual.content.splice(i, 1, ...partes.filter((p) => p.text));
      return true;
    }
    return false;
  };
  return visitar(no);
}
