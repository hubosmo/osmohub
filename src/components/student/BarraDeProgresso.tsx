// Barra fina de progresso (temas completos de um total). `cor` troca a cor de destaque, por exemplo a de uma matéria.
export function BarraDeProgresso({ completos, total, cor = "var(--accent)", rotulo }: { completos: number; total: number; cor?: string; rotulo: string }) {
  const pct = total > 0 ? Math.round((completos / total) * 100) : 0;
  return (
    <div
      role="progressbar"
      aria-label={rotulo}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={completos}
      className="w-full overflow-hidden rounded-full"
      style={{ height: 6, backgroundColor: "var(--bg-elevated)" }}
    >
      <div className="barra-enche h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: cor }} />
    </div>
  );
}
