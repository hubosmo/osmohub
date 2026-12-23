import { FilterXSS } from "xss";

// Filtro do HTML guardado no banco (legendas, objetivo, descrição do vídeo, situación problema) antes de
// `dangerouslySetInnerHTML` (docs/seguranca.md, R5). Lista fechada do que o editor produz: parágrafos, títulos,
// negrito, itálico, sublinhado, marca-texto, listas, citação, código e links. Todo o resto some (o texto fica):
// <script>, <iframe>, <img>, `style`, `onclick`, `javascript:` etc. Roda igual no servidor e no navegador (sem DOM).

const TAGS_PERMITIDAS: Record<string, string[]> = {
  p: [], br: [], hr: [],
  h1: [], h2: [], h3: [], h4: [], h5: [], h6: [],
  strong: [], b: [], em: [], i: [], u: [], s: [], mark: [], sub: [], sup: [], code: [], pre: [], blockquote: [],
  ul: [], ol: [], li: [],
  a: ["href", "title"],
  // Marcas de tema e de definição do artigo (ADR 0030): só a identidade, sem `class` nem `style`
  span: ["data-tema", "data-termo"],
};

const filtro = new FilterXSS({
  whiteList: TAGS_PERMITIDAS,
  stripIgnoreTag: true,
  stripIgnoreTagBody: ["script", "style", "iframe", "object", "embed", "template", "noscript"],
  css: false,
});

// Links abrem em outra aba e sem acesso à janela de origem, como o editor já grava
export function sanitizarHtml(html: string): string {
  return filtro.process(html).replace(/<a /g, '<a target="_blank" rel="noopener noreferrer" ');
}
