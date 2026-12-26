import Link from "next/link";
import { CheckCircle2, Circle, Pencil } from "lucide-react";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { diasHasta, faltaPara, fechaCorta, type Evento } from "@/lib/calendario";
import type { Plano, TemaDoPlano } from "@/lib/plano-estudo";

const MUITOS_POR_DIA = 6;

function Temas({ temas }: { temas: TemaDoPlano[] }) {
  return (
    <ul className="flex flex-col">
      {temas.map((t) => {
        const Icone = t.completo ? CheckCircle2 : Circle;
        return (
          <li key={t.id}>
            <Link href={t.path} data-som="cartao" className="flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm no-underline transition-colors hover:bg-[var(--bg-elevated)]" style={{ color: "var(--text-primary)" }}>
              <Icone className="h-4 w-4 shrink-0" style={{ color: t.completo ? "var(--success)" : "var(--text-muted)" }} aria-label={t.completo ? "Visto" : "Pendiente"} />
              <span className="min-w-0">
                <span className="mr-1.5 text-xs font-semibold" style={{ color: "var(--text-muted)" }}>{t.up}</span>
                <span className={t.completo ? "line-through opacity-60" : ""}>{t.titulo}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

// O plano de um parcial: quanto falta, o que fazer hoje e os dias seguintes
export function PlanoDoParcial({ evento, plano, hoje, onEditar }: { evento: Evento; plano: Plano; hoje: string; onEditar: () => void }) {
  const pct = plano.total ? Math.round((plano.vistos / plano.total) * 100) : 0;
  const quedan = plano.total - plano.vistos;
  const mensagens = {
    estudio: null,
    repaso: quedan ? "Hoy toca repasar." : "¡Ya viste todo! Repasa y haz cuestionarios.",
    libre: "Hoy es día libre.",
    "sin-dias": "No quedan días de estudio antes de la fecha. Puedes agregar días al editarla.",
  };

  return (
    <section className="rounded-xl border border-[var(--border)] p-4 sm:p-5" style={VIDRO_FOSCO}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>{evento.titulo}</h2>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>{fechaCorta(evento.fecha)} · <strong style={{ color: "var(--accent)" }}>{faltaPara(diasHasta(evento.fecha, hoje))}</strong></p>
        </div>
        <button type="button" onClick={onEditar} aria-label={`Editar ${evento.titulo}`} className="cursor-pointer rounded-md p-2 transition-colors hover:bg-[var(--bg-elevated)]" style={{ color: "var(--text-secondary)" }}>
          <Pencil className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {plano.total === 0 ? (
        <p className="mt-3 text-sm" style={{ color: "var(--text-muted)" }}>Lo que elegiste todavía no tiene temas publicados para armar el plan.</p>
      ) : (
        <>
          <p className="mb-1.5 mt-3 text-sm" style={{ color: "var(--text-secondary)" }}>
            Ya viste {plano.vistos} de {plano.total} temas{quedan > 0 && plano.diasDeEstudo > 0 && ` · ${plano.diasDeEstudo} ${plano.diasDeEstudo === 1 ? "día" : "días"} de estudio`}{plano.diasDeRevisao > 0 && ` + ${plano.diasDeRevisao} de repaso`}
          </p>
          <div className="h-1.5 overflow-hidden rounded-full" style={{ backgroundColor: "var(--bg-elevated)" }} role="progressbar" aria-label="Temas vistos" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
            <div className="barra-enche h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: "var(--accent)" }} />
          </div>
          {plano.porDia > MUITOS_POR_DIA && <p className="mt-2 text-xs font-semibold" style={{ color: "var(--error)" }}>Son {plano.porDia} temas por día. Si puedes, agrega más días de estudio.</p>}

          <h3 className="mb-1 mt-4 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>Hoy</h3>
          {mensagens[plano.hoje.tipo] && <p className="mb-1 text-sm" style={{ color: "var(--text-secondary)" }}>{mensagens[plano.hoje.tipo]}</p>}
          <Temas temas={plano.hoje.temas} />

          {plano.proximos.length > 0 && (
            <details className="mt-2">
              <summary className="cursor-pointer text-xs font-semibold" style={{ color: "var(--accent)" }}>Ver los próximos días</summary>
              <div className="mt-2 flex flex-col gap-3">
                {plano.proximos.map((d) => (
                  <div key={d.fecha}>
                    <p className="px-2 text-xs font-bold" style={{ color: "var(--text-secondary)" }}>{fechaCorta(d.fecha)}</p>
                    <Temas temas={d.temas} />
                  </div>
                ))}
              </div>
            </details>
          )}
        </>
      )}
    </section>
  );
}
