"use client";

import { useEffect, useRef, useState } from "react";

// Descrição curta do card do tema: uma linha só, para os cards terem a mesma altura. Quando o texto não cabe e
// `comBalao` está ligado (PC), ao passar o mouse no card um balão mostra a descrição inteira, acima do card para não ser cortado no fim da página. No celular o card é um
// link e não há hover: a descrição completa aparece no cabeçalho do tema.
export function TemaDescricao({ texto, comBalao }: { texto: string | null; comBalao: boolean }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [cortado, setCortado] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // O observador avisa ao começar a observar e a cada mudança de largura (janela, barra lateral)
    const observador = new ResizeObserver(() => setCortado(el.scrollWidth > el.clientWidth + 1));
    observador.observe(el);
    return () => observador.disconnect();
  }, [texto]);

  return (
    <>
      {/* Sempre reserva a linha, mesmo sem descrição, para os cards terem a mesma altura */}
      <p ref={ref} className="text-xs leading-4 mt-0.5 min-h-4 truncate" style={{ color: "var(--text-muted)" }}>
        {texto}
      </p>
      {comBalao && cortado && texto && (
        <span
          role="tooltip"
          className="pointer-events-none absolute left-14 right-4 bottom-full z-30 mb-1 rounded-lg p-3 text-xs leading-snug opacity-0 shadow-xl transition-opacity duration-150 group-hover:opacity-100 group-hover:delay-300"
          style={{ backgroundColor: "var(--bg-elevated)", border: "1px solid var(--border)", color: "var(--text-secondary)" }}
        >
          {texto}
        </span>
      )}
    </>
  );
}
