import { useRef } from "react";
import { useInView } from "framer-motion";
import { CapaReflexo } from "@/components/student/CapaReflexo";
import { cascata } from "@/lib/motion";
import { CapaDaUnidade } from "./CapaDaUnidade";
import type { UnidadeDaPortada } from "./montar-materias";

// Capa em formato stories, com os mesmos efeitos das capas de dentro da plataforma (entrada, contorno e reflexo).
// `onAbrir` recebe onde a capa está na tela, para o popup partir dali
export function CartaoDaUnidade({ unidade, ordem, cor, onAbrir }: { unidade: UnidadeDaPortada; ordem: number; cor: string; onAbrir: (origem: DOMRect) => void }) {
  const { nome, publicado } = unidade;
  // A arte só é baixada quando o cartão está chegando à tela: são muitas unidades e cada uma é uma imagem grande
  const cartao = useRef<HTMLButtonElement>(null);
  const perto = useInView(cartao, { once: true, margin: "0px 0px 200px 0px" });

  return (
    <button
      ref={cartao}
      type="button"
      onClick={(e) => onAbrir(e.currentTarget.getBoundingClientRect())}
      aria-label={publicado ? nome : `${nome}, próximamente`}
      aria-haspopup="dialog"
      data-som="cartao"
      className="entra group relative block aspect-[9/16] w-full cursor-pointer snap-start overflow-hidden rounded-2xl border border-[var(--border)] transition-transform duration-300 hover:-translate-y-1.5"
      style={{ backgroundColor: "var(--bg-surface)", ...cascata(ordem + 1) }}
    >
      {perto && <CapaDaUnidade unidade={unidade} cor={cor} className="transition-transform duration-500 group-hover:scale-[1.03]" />}
      <CapaReflexo ordem={ordem} />
      {!publicado && (
        <span className="absolute inset-x-0 bottom-0 py-2 text-[11px] font-semibold uppercase tracking-wider text-white" style={{ background: "linear-gradient(to top, var(--capa-overlay), transparent)" }}>
          Próximamente
        </span>
      )}
    </button>
  );
}
