import { Check } from "lucide-react";

// Legenda minúscula dos círculos de status dos temas (o número do TemaCard): cinza = por iniciar, cor da matéria = em
// progresso, cor da matéria preenchida com ✓ = completo. Fica ao lado do «N temas» da lista.
export function LegendaDeStatus({ cor }: { cor: string }) {
  const bolinha = "flex h-3 w-3 shrink-0 items-center justify-center rounded-full border";
  return (
    <ul className="flex items-center gap-3 text-[11px] font-medium normal-case tracking-normal" aria-label="Significado de los círculos">
      <li className="flex items-center gap-1.5">
        <span className={bolinha} style={{ borderColor: "var(--border)" }} aria-hidden="true" /> Por iniciar
      </li>
      <li className="flex items-center gap-1.5">
        <span className={bolinha} style={{ borderColor: cor }} aria-hidden="true" /> En progreso
      </li>
      <li className="flex items-center gap-1.5">
        <span className={bolinha} style={{ borderColor: cor, backgroundColor: cor, color: "white" }} aria-hidden="true">
          <Check className="h-2 w-2" strokeWidth={4} />
        </span>
        Completo
      </li>
    </ul>
  );
}

// Legenda minúscula das bolhas de nota dos cuestionarios (BolhaNota): tracejada = sem tentativa, vermelha = melhor nota
// abaixo da aprovação, verde = aprovado
export function LegendaDeNota({ meta }: { meta: number }) {
  const bolinha = "h-3 w-3 shrink-0 rounded-full border-2";
  return (
    <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium" style={{ color: "var(--text-muted)" }} aria-label="Significado de las burbujas">
      <li className="flex items-center gap-1.5">
        <span className={`${bolinha} border-dashed`} style={{ borderColor: "var(--border)" }} aria-hidden="true" /> Sin hacer
      </li>
      <li className="flex items-center gap-1.5">
        <span className={bolinha} style={{ borderColor: "var(--error)" }} aria-hidden="true" /> Para repasar (menos de {meta} %)
      </li>
      <li className="flex items-center gap-1.5">
        <span className={bolinha} style={{ borderColor: "var(--success)" }} aria-hidden="true" /> Aprobado ({meta} % o más)
      </li>
    </ul>
  );
}
