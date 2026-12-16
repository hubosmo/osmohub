"use client";

import { useEffect, useLayoutEffect, useRef, type CSSProperties } from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { BookOpen, ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { BOTTOM_SHEET, FAST, SHEET_TRANSITION } from "@/lib/motion";
import type { TemaEnlazado, TermoDefinido } from "@/lib/artigo-enlaces";

export type EnlaceAberto = { tipo: "tema"; tema: TemaEnlazado } | { tipo: "definicion"; termo: TermoDefinido };
// De que matéria é o artigo que o aluno está lendo
export type ContextoDoArtigo = { rotulo: string; cor: string };
export type Navegacao = { posicao: number; total: number; anterior?: () => void; proximo?: () => void };

type Props = {
  enlace: EnlaceAberto;
  celular: boolean;
  // Palavra tocada no texto, onde o balão se apoia no computador
  ancora: () => HTMLElement | null;
  contexto?: ContextoDoArtigo;
  navegacao?: Navegacao;
  onFechar: () => void;
};

const MARGEM = 12;

// O que o aluno vê ao tocar num termo marcado: no celular, folha que sobe de baixo; no computador, balão ao lado
// da palavra, sem tirar o ponto da leitura. Para tema, mostra para onde vai antes de sair
export function PopupDeEnlace(props: Props) {
  const { enlace, celular, onFechar } = props;
  const titulo = enlace.tipo === "tema" ? enlace.tema.titulo : enlace.termo.termo;

  return createPortal(
    celular ? (
      <Modal open onClose={onFechar} label={titulo} maxWidth="max-w-md" zIndex={60} arrastavel corDoFundo="rgba(0,0,0,0.35)"
        panelVariants={BOTTOM_SHEET} transition={SHEET_TRANSITION} containerClassName="items-end p-0" panelClassName="rounded-b-none">
        <div className="max-h-[60dvh] overflow-y-auto pb-[env(safe-area-inset-bottom,0px)]">
          <Conteudo {...props} titulo={titulo} />
        </div>
      </Modal>
    ) : (
      <Balao {...props} titulo={titulo} />
    ),
    document.body,
  );
}

function Balao(props: Props & { titulo: string }) {
  const { ancora, onFechar, titulo } = props;
  const ref = useRef<HTMLDivElement>(null);

  // Abaixo da palavra, ou acima quando não cabe. Refeito a cada desenho, rolagem ou mudança de tamanho
  useLayoutEffect(() => {
    function posicionar() {
      const el = ref.current;
      const palavra = ancora()?.getBoundingClientRect();
      if (!el || !palavra) return;
      const esquerda = palavra.left + palavra.width / 2 - el.offsetWidth / 2;
      const abaixo = palavra.bottom + 8;
      const cabeAbaixo = abaixo + el.offsetHeight + MARGEM <= window.innerHeight;
      el.style.left = `${Math.max(MARGEM, Math.min(esquerda, window.innerWidth - el.offsetWidth - MARGEM))}px`;
      el.style.top = `${cabeAbaixo ? abaixo : Math.max(MARGEM, palavra.top - el.offsetHeight - 8)}px`;
    }
    posicionar();
    window.addEventListener("scroll", posicionar, true);
    window.addEventListener("resize", posicionar);
    return () => {
      window.removeEventListener("scroll", posicionar, true);
      window.removeEventListener("resize", posicionar);
    };
  });

  useEffect(() => { ref.current?.focus({ preventScroll: true }); }, []);

  useEffect(() => {
    function fora(e: PointerEvent) {
      const alvo = e.target as HTMLElement;
      // Tocar em outra palavra troca o conteúdo, em vez de fechar
      if (!ref.current?.contains(alvo) && !alvo.closest("[data-tema], [data-termo]")) onFechar();
    }
    function tecla(e: KeyboardEvent) {
      if (e.key === "Escape") onFechar();
    }
    document.addEventListener("pointerdown", fora);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("pointerdown", fora);
      document.removeEventListener("keydown", tecla);
    };
  }, [onFechar]);

  return (
    <motion.div ref={ref} role="dialog" aria-label={titulo} tabIndex={-1} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={FAST}
      className="fixed z-[60] w-[22rem] max-w-[calc(100vw-24px)] rounded-2xl shadow-2xl outline-none" style={{ backgroundColor: "var(--bg-surface)", border: "1px solid var(--border)" }}>
      <div className="max-h-[55vh] overflow-y-auto">
        <Conteudo {...props} />
      </div>
    </motion.div>
  );
}

function Conteudo({ enlace, titulo, contexto, navegacao, onFechar }: Props & { titulo: string }) {
  const Icone = enlace.tipo === "tema" ? ArrowUpRight : BookOpen;
  return (
    <div className="flex flex-col gap-3 p-5 text-left" style={{ "--cor-enlace": contexto?.cor ?? "var(--accent)" } as CSSProperties}>
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-[var(--cor-enlace)] bg-[color-mix(in_srgb,var(--cor-enlace)_18%,transparent)] text-[var(--cor-enlace)]">
          <Icone size={20} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: "var(--text-muted)" }}>{enlace.tipo === "tema" ? "Tema relacionado" : "Definición"}</p>
          <h3 className="text-lg font-bold leading-snug" style={{ color: "var(--text-primary)" }}>{titulo}</h3>
        </div>
        <button type="button" onClick={onFechar} aria-label="Cerrar" className="cursor-pointer rounded-full p-2" style={{ color: "var(--text-secondary)" }}><X size={18} /></button>
      </div>

      {contexto && enlace.tipo === "definicion" && (
        <p className="inline-flex items-center gap-1.5 self-start rounded-full px-3 py-1 text-xs font-semibold bg-[color-mix(in_srgb,var(--cor-enlace)_14%,transparent)]" style={{ color: "var(--text-primary)" }}>
          <span aria-hidden="true" className="size-2 rounded-full bg-[var(--cor-enlace)]" />
          {contexto.rotulo}
        </p>
      )}

      {enlace.tipo === "definicion" ? (
        <p className="whitespace-pre-line text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>{enlace.termo.definicao}</p>
      ) : (
        <>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>{enlace.tema.contexto}</p>
          <Link href={enlace.tema.caminho} className="btn-capa self-start rounded-full px-5 py-2.5 text-sm font-bold text-white" style={{ backgroundColor: "var(--accent)" }}>Ir al tema</Link>
        </>
      )}

      {navegacao && (
        <div className="flex items-center justify-between border-t pt-3" style={{ borderColor: "var(--border)" }}>
          <Seta rotulo="Término anterior" onClick={navegacao.anterior}><ChevronLeft size={18} /></Seta>
          <span aria-live="polite" className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>{navegacao.posicao} de {navegacao.total}</span>
          <Seta rotulo="Término siguiente" onClick={navegacao.proximo}><ChevronRight size={18} /></Seta>
        </div>
      )}
    </div>
  );
}

function Seta({ rotulo, onClick, children }: { rotulo: string; onClick?: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} disabled={!onClick} aria-label={rotulo} className="cursor-pointer rounded-full border p-2 disabled:cursor-default disabled:opacity-35" style={{ borderColor: "var(--border)", color: "var(--text-primary)" }}>
      {children}
    </button>
  );
}
