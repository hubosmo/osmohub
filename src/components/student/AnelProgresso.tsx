// Anel que enche conforme os temas são concluídos (lista lateral de áreas e temas)
export function AnelProgresso({ completos, total, cor, tamanho = 16, espessura = 2, trilha = 0.35, brilho = false }: {
  completos: number; total: number; cor: string; tamanho?: number; espessura?: number;
  // Opacidade do fundo do anel e brilho leve na cor do arco (anel grande)
  trilha?: number; brilho?: boolean;
}) {
  const raio = 6.5;
  const volta = 2 * Math.PI * raio;
  const fracao = total > 0 ? completos / total : 0;

  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 16 16" className="shrink-0 -rotate-90" aria-hidden="true">
      <circle cx="8" cy="8" r={raio} fill="none" strokeWidth={espessura} style={{ stroke: "var(--text-muted)", opacity: trilha }} />
      {fracao > 0 && (
        <circle
          className="anel-enche"
          cx="8" cy="8" r={raio} fill="none" strokeWidth={espessura} strokeLinecap="round"
          strokeDasharray={`${volta * fracao} ${volta}`}
          style={{ stroke: cor, filter: brilho ? `drop-shadow(0 0 0.7px ${cor})` : undefined }}
        />
      )}
    </svg>
  );
}
