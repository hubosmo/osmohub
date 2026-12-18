// Quebra o nome em duas linhas para o título no estilo das capas: a última palavra vai para baixo
// ("crecimiento y" / "DESARROLLO"). Final curto (ex. "Sociedad II") leva também a palavra anterior. Nome de uma
// palavra só fica só com a forma de baixo. `embaixo` força quantas palavras vão para baixo.
export function partirNome(nome: string, embaixo?: number): [string, string] {
  const palavras = nome.trim().split(/\s+/);
  const noFim = embaixo ?? (palavras.length > 2 && palavras[palavras.length - 1].length <= 3 ? 2 : 1);
  return [palavras.slice(0, -noFim).join(" "), palavras.slice(-noFim).join(" ")];
}
