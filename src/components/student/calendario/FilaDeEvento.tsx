import { ICONES } from "@/components/student/calendario/QuadroData";
import { tipoDoEvento, type Evento } from "@/lib/calendario";

// Uma data clicável, com o ícone do tipo: na lista e na janela do dia
export function FilaDeEvento({ evento, onAbrir }: { evento: Evento; onAbrir: (e: Evento) => void }) {
  const Icone = ICONES[evento.tipo];
  const tipo = tipoDoEvento(evento.tipo);
  // O tipo só aparece por escrito quando o nome não é ele mesmo
  const detalhe = [evento.titulo === tipo.nome ? null : tipo.nome, evento.hora].filter(Boolean).join(" · ");
  return (
    <button type="button" onClick={() => onAbrir(evento)} className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-[var(--bg-elevated)]">
      <Icone className="h-4 w-4 shrink-0" style={{ color: tipo.conPlan ? "var(--accent)" : "var(--text-muted)" }} aria-label={tipo.nome} />
      <span className="min-w-0 flex-1 truncate text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{evento.titulo}</span>
      {detalhe && <span className="shrink-0 text-xs" style={{ color: "var(--text-muted)" }}>{detalhe}</span>}
    </button>
  );
}
