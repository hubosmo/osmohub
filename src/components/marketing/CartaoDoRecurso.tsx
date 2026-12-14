import type { Icon } from "@phosphor-icons/react";
import { CapaReflexo } from "@/components/student/CapaReflexo";
import { fonteCapa } from "@/components/student/fonte-capa";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { MARCA, type RecursoDoAtomo } from "@/lib/brand";
import { EsferaDoRecurso } from "./EsferaDoRecurso";

interface Props {
  recursos: RecursoDoAtomo[];
  ativo: number;
  icone: Icon;
  duracaoMs: number; // quanto falta para avançar sozinho: é o tempo que o ponto atual leva para encher
  tocado: boolean;
  onEscolher: (i: number) => void;
}

// Explica o recurso escolhido no átomo: a mesma esfera (para ligar um ao outro), o texto e um ponto por recurso
export function CartaoDoRecurso({ recursos, ativo, icone, duracaoMs, tocado, onEscolher }: Props) {
  const atual = recursos[ativo];

  return (
    <div className="atomo-cartao borda-luz entra flex w-full max-w-[30rem] flex-col 2xl:max-w-[34rem] gap-1 rounded-2xl border border-[var(--border)] px-4 pb-1.5 pt-4" style={VIDRO_FOSCO}>
      {/* O reflexo das capas, preso ao cartão. key: passa de novo a cada troca */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
        <CapaReflexo key={atual.id} />
      </span>

      {/* key: a troca de recurso refaz a entrada */}
      <div key={atual.id} className="atomo-troca flex min-h-[4.75rem] items-center gap-4" aria-live={tocado ? "polite" : "off"}>
        <EsferaDoRecurso icone={icone} destacada={false} className="h-14 w-14 shrink-0" />
        <div>
          <p className={MARCA.recursos.tituloCapa ? `${fonteCapa.className} text-2xl lowercase leading-none` : "text-base font-bold"} style={{ color: "var(--text-primary)" }}>
            {atual.nome}
          </p>
          <p className="mt-1.5 text-sm leading-snug" style={{ color: "color-mix(in srgb, var(--text-primary) 82%, transparent)" }}>
            {atual.texto}
          </p>
        </div>
      </div>

      <div className="flex justify-center">
        {recursos.map((recurso, i) => (
          <button key={recurso.id} type="button" onClick={() => onEscolher(i)} aria-label={recurso.nome} aria-current={i === ativo} className="flex h-7 items-center px-1">
            <span className={`block h-1.5 overflow-hidden rounded-full transition-[width] duration-300 ${i === ativo ? "w-7" : "w-1.5"}`} style={{ backgroundColor: "color-mix(in srgb, var(--text-primary) 28%, transparent)" }}>
              {i === ativo && (
                <span key={String(tocado)} className="atomo-tempo block h-full origin-left rounded-full" style={{ backgroundColor: "var(--accent)", animationDuration: `${duracaoMs}ms` }} />
              )}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
