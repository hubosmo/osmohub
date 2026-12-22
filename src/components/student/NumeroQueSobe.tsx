"use client";

import { useLayoutEffect, useRef } from "react";

// Número que conta de 0 até `valor` ao entrar, junto com o anel que enche (mesmo atraso e duração do .anel-enche).
// O HTML já sai com o valor final; o JS só anima o texto direto no DOM (sem estado) e respeita «reduzir movimento».
export function NumeroQueSobe({ valor, sufixo = "" }: { valor: number; sufixo?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || valor <= 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ATRASO = 450;
    const DURACAO = 800;
    el.textContent = `0${sufixo}`;
    let quadro = 0;
    const inicio = performance.now() + ATRASO;
    const passo = (agora: number) => {
      const t = Math.min(Math.max((agora - inicio) / DURACAO, 0), 1);
      el.textContent = `${Math.round(valor * (1 - Math.pow(1 - t, 3)))}${sufixo}`;
      if (t < 1) quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [valor, sufixo]);

  return <span ref={ref}>{valor}{sufixo}</span>;
}
