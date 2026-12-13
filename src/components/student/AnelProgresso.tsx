// Anel que enche conforme os temas são concluídos (lista lateral de áreas e temas)
export function AnelProgresso({ completos, total, cor, tamanho = 16 }: { completos: number; total: number; cor: string; tamanho?: number }) {
  const raio = 6.5;
  const volta = 2 * Math.PI * raio;
  const fracao = total > 0 ? completos / total : 0;

  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 16 16" className="shrink-0 -rotate-90" aria-hidden="true">
      <circle cx="8" cy="8" r={raio} fill="none" strokeWidth="2" style={{ stroke: "var(--text-muted)", opacity: 0.35 }} />
      {fracao > 0 && (
        <circle
          className="anel-enche"
          cx="8" cy="8" r={raio} fill="none" strokeWidth="2" strokeLinecap="round"
          strokeDasharray={`${volta * fracao} ${volta}`}
          style={{ stroke: cor }}
        />
      )}
    </svg>
  );
}
