import { HandTapIcon } from "@phosphor-icons/react/dist/ssr";
import { fonteCapa } from "@/components/student/fonte-capa";
import { MARCA, type RecursoDoAtomo } from "@/lib/brand";

interface Props {
  recursos: RecursoDoAtomo[];
  ativo: number;
  duracaoMs: number; // quanto falta para avançar sozinho: é o tempo que o ponto atual leva para encher
  tocado: boolean;
  pausado: boolean; // mouse sobre um elétron: o ponto espera
  convidar: boolean; // ninguém clicou ainda: mostra que dá para tocar
  onEscolher: (i: number) => void;
}

// Legenda do átomo, sem caixa: o recurso escolhido e um ponto por recurso
export function LegendaDoRecurso({ recursos, ativo, duracaoMs, tocado, pausado, convidar, onEscolher }: Props) {
  const atual = recursos[ativo];

  return (
    <div className="entra relative flex w-full max-w-[28rem] flex-col items-center gap-1 text-center 2xl:max-w-[34rem]">
      {/* key: a troca de recurso refaz a entrada e o brilho do título */}
      <div key={atual.id} className="atomo-troca flex min-h-[5rem] flex-col items-center justify-start" aria-live={tocado ? "polite" : "off"}>
        <p className={`texto-reflexo ${MARCA.recursos.tituloCapa ? `${fonteCapa.className} text-3xl lowercase leading-tight` : "text-lg font-bold"}`}>
          {atual.nome}
        </p>
        <p className="mt-1 max-w-sm text-sm leading-snug" style={{ color: "color-mix(in srgb, var(--text-primary) 82%, transparent)" }}>
          {atual.texto}
        </p>
      </div>

      <div className="flex justify-center">
        {recursos.map((recurso, i) => (
          <button key={recurso.id} type="button" onClick={() => onEscolher(i)} aria-label={recurso.nome} aria-current={i === ativo} className="-my-1.5 flex h-10 items-center px-2 md:my-0 md:h-7 md:px-1">
            <span className={`block h-1.5 overflow-hidden rounded-full transition-[width] duration-300 ${i === ativo ? "w-7" : "w-1.5"}`} style={{ backgroundColor: "color-mix(in srgb, var(--text-primary) 28%, transparent)" }}>
              {i === ativo && (
                <span key={`${tocado}-${pausado}`} className="atomo-tempo block h-full origin-left rounded-full" style={{ backgroundColor: "var(--accent)", animationDuration: `${duracaoMs}ms`, animationPlayState: pausado ? "paused" : "running" }} />
              )}
            </span>
          </button>
        ))}
      </div>

      {/* Invisível em vez de removido: a legenda não muda de altura no primeiro clique */}
      <p className={`flex items-center gap-1.5 text-xs font-semibold motion-safe:animate-pulse ${convidar ? "" : "invisible"}`} style={{ color: "var(--text-secondary)" }}>
        <HandTapIcon size={16} weight="duotone" aria-hidden="true" />
        Toca un electrón para ver más
      </p>
    </div>
  );
}
