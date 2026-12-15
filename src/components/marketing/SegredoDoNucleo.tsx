import Link from "next/link";
import { ClipboardCheck, ListChecks, PlayCircle, X } from "lucide-react";
import { useReducedMotion, type Variants } from "framer-motion";
import { Modal } from "@/components/ui/Modal";
import { VIDRO_FOSCO_JANELA, VIDRO_JANELA_LEVE } from "@/components/ui/vidro-fosco";
import { TituloCapa } from "@/components/student/TituloCapa";
import { EsferaBolha } from "./EsferaBolha";
import { CartaoDoElemento } from "./CartaoDoElemento";
import { MARCA } from "@/lib/brand";
import { emModoLeve } from "@/lib/modo-leve";
import { cascata, MODAL_PANEL, SMOOTH } from "@/lib/motion";

interface Props {
  aberto: boolean;
  // Centro do núcleo na tela: o popup sai dali e volta para ali
  origem: { x: number; y: number } | null;
  onFechar: () => void;
}

const ICONES = { video: PlayCircle, cuestionario: ClipboardCheck, plan: ListChecks };
// Bolhas que sobem no fundo: posição (%), tamanho (px), duração e atraso (s)
const BOLHAS = [[8, 12, 7, 0], [22, 7, 9, 2.5], [38, 16, 8, 1.2], [57, 9, 10, 3.4], [70, 14, 7.5, 0.6], [84, 8, 9.5, 4.2], [93, 11, 8.5, 1.9]];

// O segredo do núcleo do átomo: a plataforma apresentada como um elemento, com o que ela é e o que o aluno ganha
// (textos em lib/brand.ts). No computador em duas colunas; no celular numa só, com o botão preso embaixo
export function SegredoDoNucleo({ aberto, origem, onFechar }: Props) {
  const reduzir = useReducedMotion();
  const { segredo } = MARCA.portada;
  if (!segredo) return null;

  let painel: Variants = MODAL_PANEL;
  if (origem && !reduzir) {
    const noNucleo = { opacity: 0, scale: 0.15, x: origem.x - window.innerWidth / 2, y: origem.y - window.innerHeight / 2 };
    painel = { initial: noNucleo, animate: { opacity: 1, scale: 1, x: 0, y: 0 }, exit: noNucleo };
  }

  const botao = (
    <Link href="/cadastro" className="btn-capa block w-full rounded-xl px-6 py-3 text-center text-sm font-bold uppercase tracking-wide text-white" style={{ backgroundColor: "var(--accent)" }}>
      Probá gratis
    </Link>
  );

  return (
    <Modal open={aberto} onClose={onFechar} label={segredo.titulo} maxWidth="max-w-md md:max-w-2xl" panelVariants={painel} transition={SMOOTH} panelStyle={{ ...(emModoLeve() ? VIDRO_JANELA_LEVE : VIDRO_FOSCO_JANELA), boxShadow: "0 0 70px color-mix(in srgb, var(--accent) 35%, transparent)" }}>
      <div className="relative">
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
          {BOLHAS.map(([x, lado, duracao, atraso]) => (
            <span key={x} className="segredo-bolha absolute bottom-0 rounded-full border border-white/30 opacity-0" style={{ left: `${x}%`, width: lado, height: lado, backgroundColor: "color-mix(in srgb, var(--accent) 45%, transparent)", animationDuration: `${duracao}s`, animationDelay: `${atraso}s` }} />
          ))}
        </span>

        <div className="relative flex max-h-[90dvh] flex-col">
          <button type="button" onClick={onFechar} aria-label="Cerrar" className="absolute right-3 top-3 z-10 cursor-pointer p-2 transition-opacity hover:opacity-70" style={{ color: "var(--text-muted)" }}>
            <X size={18} />
          </button>

          <div className="grid min-h-0 flex-1 gap-5 overflow-y-auto px-6 pb-2 pt-6 md:grid-cols-[14rem_1fr] md:items-center md:gap-6 [scrollbar-color:var(--border)_transparent] [scrollbar-width:thin]">
            <div className="flex flex-col items-center gap-4 text-center">
              <CartaoDoElemento elemento={segredo.elemento} />
              {MARCA.recursos.tituloCapa ? (
                <TituloCapa como="h2" nome={segredo.titulo} className="text-3xl" />
              ) : (
                <h2 className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>{segredo.titulo}</h2>
              )}
              <p className="entra text-base font-semibold leading-snug" style={{ color: "var(--text-primary)", ...cascata(3) }}>{segredo.frase}</p>
            </div>

            <div className="flex flex-col gap-4 md:pr-4">
              <p className="entra text-sm leading-relaxed md:pr-4" style={{ color: "var(--text-secondary)", ...cascata(4) }}>{segredo.intro}</p>
              <ul className="flex flex-col gap-3">
                {segredo.beneficios.map(({ icone, nome, texto }, i) => (
                  <li key={nome} className="entra flex items-center gap-3" style={cascata(5 + i)}>
                    <span className="shrink-0"><EsferaBolha icone={ICONES[icone]} /></span>
                    <span className="text-sm leading-snug" style={{ color: "var(--text-secondary)" }}>
                      <strong className="block" style={{ color: "var(--text-primary)" }}>{nome}</strong>
                      {texto}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="entra text-center text-sm font-bold md:text-left" style={{ color: "var(--text-primary)", ...cascata(8) }}>{segredo.fecho}</p>
              <div className="hidden md:block">{botao}</div>
            </div>
          </div>

          <div className="flex flex-col gap-2 px-6 pb-4 pt-3">
            <div className="md:hidden">{botao}</div>
            <p className="text-center text-[11px]" style={{ color: "var(--text-muted)" }}>{segredo.aviso}</p>
          </div>
        </div>
      </div>
    </Modal>
  );
}
