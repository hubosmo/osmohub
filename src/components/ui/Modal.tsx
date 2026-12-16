"use client";

import { useEffect, type CSSProperties, type ReactNode } from "react";
import { motion, AnimatePresence, useDragControls, type Transition, type Variants } from "framer-motion";
import { MODAL_BACKDROP, MODAL_PANEL, MODAL_TRANSITION } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  // Descrição para leitores de tela
  label: string;
  // Classe Tailwind de largura máxima do painel
  maxWidth?: string;
  panelClassName?: string;
  panelStyle?: CSSProperties;
  // Para modais que precisam ficar acima de tudo (ex.: guarda de navegação)
  zIndex?: number;
  blurBackdrop?: boolean;
  // Outra entrada para o painel (ex.: folha que sobe de baixo no celular) e o tempo dela, também usado no fundo
  panelVariants?: Variants;
  transition?: Transition;
  // Classes do fundo, para mudar onde o painel fica (ex.: "items-end p-0")
  containerClassName?: string;
  // Folha de celular: mostra uma alça que, puxada para baixo, fecha
  arrastavel?: boolean;
  // Cor do fundo, para quando a tela atrás precisa continuar legível
  corDoFundo?: string;
  children: ReactNode;
}

export function Modal({
  open,
  onClose,
  label,
  maxWidth = "max-w-md",
  panelClassName,
  panelStyle,
  zIndex = 50,
  blurBackdrop = false,
  panelVariants = MODAL_PANEL,
  transition,
  containerClassName,
  arrastavel = false,
  corDoFundo = "rgba(0,0,0,0.6)",
  children,
}: ModalProps) {
  const arraste = useDragControls();
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          variants={MODAL_BACKDROP} initial="initial" animate="animate" exit="exit"
          transition={transition ?? { duration: 0.18 }}
          className={cn("fixed inset-0 flex items-center justify-center p-4", containerClassName)}
          style={{
            zIndex,
            backgroundColor: corDoFundo,
            ...(blurBackdrop ? { backdropFilter: "blur(2px)" } : {}),
          }}
          onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={label}
            variants={panelVariants} initial="initial" animate="animate" exit="exit"
            transition={transition ?? MODAL_TRANSITION}
            className={cn("w-full rounded-2xl shadow-2xl", maxWidth, panelClassName)}
            style={{ backgroundColor: "var(--bg-surface)", border: "1px solid var(--border)", ...panelStyle }}
            // Só a alça arrasta: o conteúdo do painel continua rolando normalmente
            drag={arrastavel ? "y" : false}
            dragControls={arraste}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => { if (info.offset.y > 80) onClose(); }}
          >
            {arrastavel && (
              <div aria-hidden="true" onPointerDown={(e) => arraste.start(e)} className="flex cursor-grab touch-none justify-center pt-3 pb-1">
                <span className="h-1 w-10 rounded-full" style={{ backgroundColor: "var(--border)" }} />
              </div>
            )}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
