import { useRef } from "react";
import { useInView } from "framer-motion";
import { Check, Plus } from "lucide-react";
import { CapaReflexo } from "@/components/student/CapaReflexo";
import { cascata } from "@/lib/motion";
import { ArteDaMateria } from "./ArteDaMateria";
import type { MateriaDoPlano } from "./MontePlano";

interface Props {
  materia: MateriaDoPlano;
  ordem: number;
  escolhida: boolean;
  // Recebe o próprio cartão: é de onde a cópia voa até o carrinho (e para onde volta)
  onAlternar: (cartao: HTMLElement) => void;
}

// Capa pequena em formato stories para pôr ou tirar a matéria do carrinho
export function CartaoDaMateria({ materia, ordem, escolhida, onAlternar }: Props) {
  const cartao = useRef<HTMLButtonElement>(null);
  const perto = useInView(cartao, { once: true, margin: "0px 0px 200px 0px" });
  const { disponivel } = materia;

  return (
    <div className="entra" style={cascata(ordem + 1)}>
      <button
        ref={cartao}
        type="button"
        onClick={(e) => disponivel && onAlternar(e.currentTarget)}
        aria-pressed={escolhida}
        aria-disabled={!disponivel}
        aria-label={disponivel ? materia.nome : `${materia.nome}, próximamente`}
        data-som={disponivel ? "cartao" : undefined}
        className={`group relative block aspect-[9/16] w-24 overflow-hidden rounded-2xl border-2 transition-[translate,box-shadow,border-color] duration-300 md:h-[16rem] md:w-[9rem] ${disponivel ? "cursor-pointer hover:-translate-y-1" : "cursor-default"}`}
        style={{ backgroundColor: "var(--bg-surface)", borderColor: escolhida ? "var(--accent)" : "var(--border)", boxShadow: escolhida ? "0 0 22px color-mix(in srgb, var(--accent) 55%, transparent)" : undefined }}
      >
        <span className={`block h-full w-full ${disponivel ? "" : "opacity-45 grayscale"}`}>{perto && <ArteDaMateria materia={materia} />}</span>
        <CapaReflexo ordem={ordem} />
        {disponivel && (
          // key: ao pôr ou tirar, a bolha estoura de novo
          <span key={String(escolhida)} aria-hidden="true" className="bolha-estoura absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full border border-white/70 text-white" style={{ backgroundColor: escolhida ? "var(--accent)" : "rgba(0,0,0,0.55)" }}>
            {escolhida ? <Check size={14} /> : <Plus size={14} />}
          </span>
        )}
        {/* Dentro da capa, como o «próximamente» das UPs: assim a capa fica da altura do carrinho */}
        <span className={`absolute inset-x-0 bottom-0 pb-2 pt-4 text-[10px] md:text-[11px] font-semibold text-white ${materia.detalle === "próximamente" ? "uppercase md:tracking-wider" : ""}`} style={{ background: "linear-gradient(to top, var(--capa-overlay), transparent)" }}>{materia.detalle}</span>
      </button>
    </div>
  );
}
