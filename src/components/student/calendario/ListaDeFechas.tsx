import { diasHasta, faltaPara, fechaCorta, tipoDoEvento, type Evento } from "@/lib/calendario";

function Linha({ evento, hoje, temCard, onAbrir }: { evento: Evento; hoje: string; temCard: boolean; onAbrir: (e: Evento) => void }) {
  return (
    <li className={temCard ? "hidden lg:block" : undefined}>
      <button type="button" onClick={() => onAbrir(evento)} className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-[var(--bg-elevated)]">
        <span className="w-20 shrink-0 text-xs font-bold" style={{ color: "var(--text-secondary)" }}>{fechaCorta(evento.fecha)}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{evento.titulo}</span>
          <span className="block text-xs" style={{ color: "var(--text-muted)" }}>{tipoDoEvento(evento.tipo).nome}{evento.hora ? ` · ${evento.hora}` : ""}</span>
        </span>
        <span className="shrink-0 text-xs" style={{ color: "var(--text-muted)" }}>{faltaPara(diasHasta(evento.fecha, hoje))}</span>
      </button>
    </li>
  );
}

export function ListaDeFechas({ eventos, hoje, comCard, onAbrir }: { eventos: Evento[]; hoje: string; comCard: Record<string, unknown>; onAbrir: (e: Evento) => void }) {
  const proximas = eventos.filter((e) => e.fecha >= hoje);
  const passadas = eventos.filter((e) => e.fecha < hoje).reverse();
  const linhas = (lista: Evento[]) => <ul>{lista.map((e) => <Linha key={e.id} evento={e} hoje={hoje} temCard={e.id in comCard} onAbrir={onAbrir} />)}</ul>;

  return (
    <>
      <h2 className="mb-2 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>Lo que viene</h2>
      {proximas.length ? linhas(proximas) : <p className="px-2 text-sm" style={{ color: "var(--text-muted)" }}>No tienes fechas próximas.</p>}
      {passadas.length > 0 && (
        <details className="mt-3">
          <summary className="cursor-pointer px-2 text-xs font-semibold" style={{ color: "var(--text-muted)" }}>Fechas anteriores ({passadas.length})</summary>
          {linhas(passadas)}
        </details>
      )}
    </>
  );
}
