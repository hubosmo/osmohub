// «Término cubierto» das questões (card «Lo que aprenderás»): sempre começa com maiúscula.
// Aplicado ao gravar e ao ler, para valer também para o que já está no banco.
export function normalizarTermo(valor: string | null | undefined): string | null {
  const termo = valor?.replace(/\s+/g, " ").trim();
  if (!termo) return null;
  // pH, mRNA e nomes com letra grega (α-amilasa) mantêm a grafia científica
  const primeiraPalavra = termo.split(" ")[0];
  if (/^\p{Ll}[^\p{Lu}]*\p{Lu}/u.test(primeiraPalavra) || /^\p{Script=Greek}/u.test(termo)) return termo;
  return termo.replace(/^([¿¡("'«\s]*)(\p{Ll})/u, (_, antes: string, letra: string) => antes + letra.toLocaleUpperCase("es"));
}

export function comTermoNormalizado<T extends { termo: string | null }>(questao: T): T {
  return { ...questao, termo: normalizarTermo(questao.termo) };
}
