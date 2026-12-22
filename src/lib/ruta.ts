// Ordem de estudo: compara duas posições na estrutura [curso, UP, matéria, tema], nível por nível
export function compararRuta(a: number[], b: number[]): number {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const d = (a[i] ?? 0) - (b[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
}
