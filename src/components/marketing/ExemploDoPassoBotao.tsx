"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Expand } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import type { PassoDoMetodo } from "@/lib/brand";
import { PopupDaAula } from "./PopupDaAula";

interface Props {
  passo: PassoDoMetodo;
  // A unidade e todos os passos, para o popup mostrar os outros exemplos em abas
  unidad: string;
  passos: PassoDoMetodo[];
  // O desenho do passo, que vira o botão que abre o exemplo
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  // Para quem avança sozinho (abas do celular) parar enquanto o popup está aberto
  aoMudar?: (aberto: boolean) => void;
}

export function ExemploDoPassoBotao({ passo, unidad, passos, children, className = "", style, aoMudar }: Props) {
  const [aberto, setAberto] = useState(false);
  // O popup só existe depois do primeiro toque (o vídeo não baixa antes) e mora no body: dentro do mapa, o
  // deslocamento do hover prenderia o fundo escuro ao cartão
  const [usado, setUsado] = useState(false);

  if (!passo.exemplo) return <div className={className} style={style}>{children}</div>;

  function mudar(valor: boolean) {
    setAberto(valor);
    setUsado(true);
    aoMudar?.(valor);
  }

  return (
    <>
      <button type="button" onClick={() => mudar(true)} aria-label={`Ver ejemplo: ${passo.acao}`} aria-haspopup="dialog" className={`relative flex w-full cursor-pointer flex-col items-center ${className}`} style={style}>
        {children}
        <span aria-hidden="true" className="-mt-3 inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-white" style={{ backgroundColor: "var(--accent)" }}>
          <Expand size={12} /> Ver ejemplo
        </span>
      </button>
      {usado && createPortal(
        <Modal open={aberto} onClose={() => mudar(false)} label={`Ejemplos de la ${unidad}`} maxWidth="max-w-3xl" zIndex={60} blurBackdrop panelClassName="max-h-[90dvh] overflow-y-auto">
          <PopupDaAula unidad={unidad} passos={passos} inicial={passo.id} onFechar={() => mudar(false)} />
        </Modal>,
        document.body,
      )}
    </>
  );
}
