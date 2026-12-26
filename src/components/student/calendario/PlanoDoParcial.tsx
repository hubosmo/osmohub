import { useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, ChevronRight, Circle, Pencil, RotateCcw } from "lucide-react";
import { AlturaSuave } from "@/components/ui/AlturaSuave";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { diasHasta, faltaPara, fechaCorta, type Evento } from "@/lib/calendario";
import type { Plano, TemaDoPlano } from "@/lib/plano-estudo";

const MUITOS_POR_DIA = 6;

function Temas({ temas, repaso = false }: { temas: TemaDoPlano[]; repaso?: boolean }) {
  return (
    <ul className="flex flex-col">
      {temas.map((t) => {
        const Icone = repaso ? RotateCcw : t.completo ? CheckCircle2 : Circle;
        const visto = t.completo && !repaso;
        return (
          <li key={t.id}>
            <Link href={t.path} data-som="cartao" className="flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm no-underline transition-colors hover:bg-[var(--bg-elevated)]" style={{ color: "var(--text-primary)" }}>
              <Icone className="h-4 w-4 shrink-0" style={{ color: visto ? "var(--success)" : "var(--text-muted)" }} aria-label={repaso ? "Repasar" : visto ? "Visto" : "Pendiente"} />
              <span className="min-w-0">
                <span className="mr-1.5 text-xs font-semibold" style={{ color: "var(--text-muted)" }}>{t.up}</span>
                <span className={visto ? "line-through opacity-60" : ""}>{t.titulo}</span>
              </span>
              <ChevronRight className="ml-auto h-4 w-4 shrink-0 lg:hidden" style={{ color: "var(--text-muted)" }} aria-hidden="true" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

// O plano de um parcial: quanto falta, o que fazer hoje e os dias seguintes
export function PlanoDoParcial({ evento, plano, hoje, onEditar }: { evento: Evento; plano: Plano; hoje: string; onEditar: () => void }) {
  const [verProximos, setVerProximos] = useState(false);
  const card = useRef<HTMLElement>(null);
  // Fechando pelo fim da lista, a tela volta para o card
  const recolher = () => { setVerProximos(false); card.current?.scrollIntoView({ block: "nearest" }); };
  const pct = plano.total ? Math.round((plano.vistos / plano.total) * 100) : 0;
  const quedan = plano.total - plano.vistos;
  const dias = diasHasta(evento.fecha, hoje);
  const ritmo = [
    quedan > 0 && plano.diasDeEstudo > 0 && `${plano.diasDeEstudo} ${plano.diasDeEstudo === 1 ? "día" : "días"} de estudio`,
    plano.diasDeRevisao > 0 && `${plano.diasDeRevisao} de repaso`,
  ].filter(Boolean).join(" + ");
  const mensagens = {
    estudio: null,
    repaso: quedan ? "Hoy toca repasar." : "¡Ya viste todo! Repasa y haz cuestionarios.",
    libre: "Hoy es día libre.",
    "sin-dias": "No quedan días de estudio antes de la fecha. Puedes agregar días al editarla.",
  };

  return (
    <section ref={card} className="scroll-mt-32 rounded-xl border border-[var(--border)] p-4 sm:p-5" style={VIDRO_FOSCO}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>{evento.titulo}</h2>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>{fechaCorta(evento.fecha)}<span className="hidden lg:inline"> · <strong style={{ color: "var(--accent)" }}>{faltaPara(dias)}</strong></span></p>
        </div>
        <strong className="shrink-0 pt-1 text-sm lg:hidden" style={{ color: "var(--accent)" }}>{dias > 1 ? `${dias} días` : faltaPara(dias)}</strong>
        <button type="button" onClick={onEditar} aria-label={`Editar ${evento.titulo}`} className="cursor-pointer rounded-md p-2 transition-colors hover:bg-[var(--bg-elevated)]" style={{ color: "var(--text-secondary)" }}>
          <Pencil className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {plano.total === 0 ? (
        <p className="mt-3 text-sm" style={{ color: "var(--text-muted)" }}>Lo que elegiste todavía no tiene temas publicados para armar el plan.</p>
      ) : (
        <>
          <p className="mb-1.5 mt-3 hidden text-sm lg:block" style={{ color: "var(--text-secondary)" }}>
            Ya viste {plano.vistos} de {plano.total} temas{ritmo && ` · ${ritmo}`}
          </p>
          <div className="mt-3 flex items-center gap-3 lg:mt-0">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full" style={{ backgroundColor: "var(--bg-elevated)" }} role="progressbar" aria-label="Temas vistos" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
              <div className="barra-enche h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: "var(--accent)" }} />
            </div>
            <span className="shrink-0 text-xs font-semibold lg:hidden" style={{ color: "var(--text-secondary)" }}>{plano.vistos} de {plano.total}</span>
          </div>
          {plano.porDia > MUITOS_POR_DIA && <p className="mt-2 text-xs font-semibold" style={{ color: "var(--error)" }}>Son {plano.porDia} temas por día. Si puedes, agrega más días de estudio.</p>}

          <h3 className="mb-1 mt-4 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
            Hoy{plano.hoje.temas.length > 0 && <span className="lg:hidden"> · {plano.hoje.temas.length} {plano.hoje.temas.length === 1 ? "tema" : "temas"}</span>}
          </h3>
          {mensagens[plano.hoje.tipo] && <p className="mb-1 text-sm" style={{ color: "var(--text-secondary)" }}>{mensagens[plano.hoje.tipo]}</p>}
          <Temas temas={plano.hoje.temas} repaso={plano.hoje.tipo === "repaso"} />

          {plano.proximos.length > 0 && (
            <AlturaSuave>
            <div className="pt-2">
              <button type="button" onClick={() => setVerProximos((v) => !v)} aria-expanded={verProximos} className="cursor-pointer text-xs font-semibold" style={{ color: "var(--accent)" }}>
                {verProximos ? "Ocultar los próximos días ▴" : "Ver los próximos días ▾"}
              </button>
              {verProximos && (
                <div className="mt-2 flex flex-col gap-3">
                  {ritmo && <p className="px-2 text-xs lg:hidden" style={{ color: "var(--text-muted)" }}>{ritmo}</p>}
                  {plano.proximos.map((d) => (
                    <div key={d.fecha}>
                      <p className="px-2 text-xs font-bold" style={{ color: "var(--text-secondary)" }}>{fechaCorta(d.fecha)}</p>
                      <Temas temas={d.temas} />
                    </div>
                  ))}
                  <button type="button" onClick={recolher} className="w-fit cursor-pointer text-xs font-semibold" style={{ color: "var(--accent)" }}>Ocultar ▴</button>
                </div>
              )}
            </div>
            </AlturaSuave>
          )}
        </>
      )}
    </section>
  );
}
