// Cores vindas do banco (cor_destaque): garante que o texto branco continue legível em cima delas.

const CONTRASTE_MINIMO = 3;

function luminancia(canais: number[]): number {
  const [r, g, b] = canais.map((c) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// Escurece cores claras demais (ex. verde-limão) até o branco ter contraste; as demais voltam iguais.
// Recebe e devolve o formato de 6 dígitos já validado por `corValida`.
export function corLegivel(cor: string): string {
  let canais = [1, 3, 5].map((i) => parseInt(cor.slice(i, i + 2), 16));
  if (1.05 / (luminancia(canais) + 0.05) >= CONTRASTE_MINIMO) return cor;
  while (1.05 / (luminancia(canais) + 0.05) < CONTRASTE_MINIMO) canais = canais.map((c) => Math.floor(c * 0.94));
  return `#${canais.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}
