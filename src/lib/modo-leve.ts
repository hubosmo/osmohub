// Celular e tablet (largura menor que 1024 px ou tela de toque): partes pesadas da página pública rodam numa versão
// mais leve. A mesma regra está em globals.css (.atomo-brilho), com @media.
export const MODO_LEVE = "(max-width: 1023px), (pointer: coarse)";

// Só no navegador (no servidor não há tela): false fora dele
export function emModoLeve(): boolean {
  return typeof window !== "undefined" && window.matchMedia(MODO_LEVE).matches;
}
