import Link from "next/link";
import { X } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useIsMobile } from "@/hooks/useIsMobile";
import { BOTTOM_SHEET, OVERLAY, SHEET_TRANSITION, SMOOTH } from "@/lib/motion";
import { CapaDaUnidade } from "./CapaDaUnidade";
import { ResumoDaUnidade } from "./ResumoDaUnidade";
import { useVooDaCapa } from "./useVooDaCapa";
import type { UnidadeDaPortada } from "./montar-materias";

export type Escolhida = { unidade: UnidadeDaPortada; origem: DOMRect };

// Popup de uma unidade. No computador a capa sai do cartão e cresce ao lado do texto; no celular sobe de baixo
export function DetalheDaUnidade({ escolhida, cor, aberto, onFechar }: { escolhida: Escolhida | null; cor: string; aberto: boolean; onFechar: () => void }) {
  const celular = useIsMobile();
  const { pousar, voltar } = useVooDaCapa(celular ? null : escolhida?.origem ?? null);
  const unidade = escolhida?.unidade;

  const botao = (
    <Link href="/cadastro" className="btn-capa block rounded-xl px-6 py-3 text-center text-sm font-bold uppercase tracking-wide text-white" style={{ backgroundColor: "var(--accent)" }}>
      Probá gratis
    </Link>
  );

  // No celular a capa é pequena e vai ao lado da situação problema
  const capaNoCelular = celular && unidade ? (
    <div className="aspect-[9/16] w-24 overflow-hidden rounded-xl">
      <CapaDaUnidade unidade={unidade} cor={cor} />
    </div>
  ) : undefined;

  function fechar() {
    voltar();
    onFechar();
  }

  return (
    <Modal
      open={aberto}
      onClose={fechar}
      label={unidade?.nome ?? ""}
      maxWidth={celular ? "max-w-none" : "max-w-3xl"}
      // No computador o painel só esmaece: movendo ou escalando, atrapalharia o voo da capa
      panelVariants={celular ? BOTTOM_SHEET : OVERLAY}
      transition={celular ? SHEET_TRANSITION : SMOOTH}
      containerClassName={celular ? "items-end p-0" : undefined}
      panelClassName={celular ? "rounded-b-none" : undefined}
      panelStyle={{ borderColor: `color-mix(in srgb, ${cor} 55%, var(--border))`, boxShadow: `0 0 60px color-mix(in srgb, ${cor} 25%, transparent)` }}
      blurBackdrop
    >
      {unidade && (
        <div className="relative flex max-h-[90dvh] flex-col md:flex-row">
          <button type="button" onClick={fechar} aria-label="Cerrar" className="absolute right-3 top-3 z-20 cursor-pointer p-2 transition-opacity hover:opacity-70" style={{ color: "var(--text-muted)" }}>
            <X size={18} />
          </button>

          {/* O nome da matéria e o número da unidade já vêm na capa, então o texto fica com o espaço todo */}
          {!celular && (
            <div className="flex w-[18.25rem] shrink-0 flex-col gap-3 py-5 pl-5">
              <div ref={pousar} className="relative z-10 aspect-[9/16] w-full overflow-hidden rounded-2xl">
                <CapaDaUnidade unidade={unidade} cor={cor} />
              </div>
              {botao}
            </div>
          )}

          <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-2 pt-10 md:pb-5 md:pt-9 [scrollbar-color:var(--border)_transparent] [scrollbar-width:thin]">
            {unidade.publicado ? (
              <ResumoDaUnidade unidade={unidade} capa={capaNoCelular} compacto={celular} />
            ) : (
              <div className="flex items-center gap-3">
                {capaNoCelular && <div className="shrink-0">{capaNoCelular}</div>}
                <p className="entra text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>Estamos preparando este contenido. Muy pronto vas a poder estudiarlo aquí.</p>
              </div>
            )}
          </div>

          {/* No celular o botão fica preso embaixo, sempre à vista */}
          <div className="p-5 pt-3 md:hidden">{botao}</div>
        </div>
      )}
    </Modal>
  );
}
