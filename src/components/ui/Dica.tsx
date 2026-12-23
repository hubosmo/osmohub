"use client";

import { useState, type FocusEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";

// Dica no estilo do sistema, no lugar do `title` do navegador (que não aceita estilo e muda de um navegador para outro).
// Mora no <body> (portal) e fixa na tela: assim nenhum card com overflow oculto a corta.
const MARGEM = 12;
const LARGURA = 288;
const PERTO_DO_TOPO = 72;

export type PosicaoDaDica = { x: number; y: number; abaixo: boolean; direita?: boolean };

// Posição da dica para um elemento: centrada em cima dele; perto do topo da tela, desce para baixo; nas laterais, fica dentro da tela
export function posicionarDica(r: DOMRect, lado: "cima" | "direita" = "cima"): PosicaoDaDica {
  // «direita»: ao lado do elemento, para itens de menus laterais
  if (lado === "direita") return { x: r.right, y: r.top + r.height / 2, abaixo: false, direita: true };
  const folga = LARGURA / 2 + MARGEM;
  const abaixo = r.top < PERTO_DO_TOPO;
  return { x: Math.min(Math.max(r.left + r.width / 2, folga), window.innerWidth - folga), y: abaixo ? r.bottom : r.top, abaixo };
}

export function DicaFlutuante({ texto, posicao }: { texto: string; posicao: PosicaoDaDica }) {
  return createPortal(
    <div
      role="tooltip"
      className="dica-texto pointer-events-none fixed z-[80] rounded-lg px-3 py-2 text-xs font-semibold leading-snug shadow-xl"
      style={{
        left: posicao.x,
        top: posicao.y,
        width: "max-content",
        maxWidth: LARGURA,
        transform: posicao.direita ? "translate(8px, -50%)" : `translate(-50%, ${posicao.abaixo ? "8px" : "calc(-100% - 8px)"})`,
        backgroundColor: "var(--bg-elevated)",
        border: "1px solid var(--border)",
        color: "var(--text-primary)",
      }}
    >
      {texto}
    </div>,
    document.body,
  );
}

// Envolve qualquer elemento (botão de ícone, bolinha...) e mostra `texto` ao passar o mouse ou ao focar com o teclado.
// Some ao clicar, para não ficar por cima do que o clique abre. O elemento de dentro deve ter o próprio nome acessível
// (aria-label ou texto): a dica é um reforço visual para quem usa o mouse.
// `texto` vazio desliga a dica (o elemento de dentro aparece normalmente). `lado="direita"` serve a menus laterais.
export function Dica({ texto, children, className = "inline-flex", lado = "cima" }: { texto?: string; children: ReactNode; className?: string; lado?: "cima" | "direita" }) {
  const [posicao, setPosicao] = useState<PosicaoDaDica | null>(null);

  function abrir(el: HTMLElement) {
    setPosicao(posicionarDica(el.getBoundingClientRect(), lado));
  }
  function aoFocar(e: FocusEvent<HTMLElement>) {
    // Só o foco por teclado: clicar num botão também o foca, e a dica ficaria presa depois do clique
    if (e.target.matches(":focus-visible")) abrir(e.currentTarget);
  }

  return (
    <span
      className={className}
      onMouseEnter={(e) => abrir(e.currentTarget)}
      onMouseLeave={() => setPosicao(null)}
      onFocus={aoFocar}
      onBlur={() => setPosicao(null)}
      onClick={() => setPosicao(null)}
    >
      {children}
      {posicao && texto && <DicaFlutuante texto={texto} posicao={posicao} />}
    </span>
  );
}
