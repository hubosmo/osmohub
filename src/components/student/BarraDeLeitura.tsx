"use client";

import { useEffect, useRef } from "react";

// Linha no rodapé da barra de caminho que enche conforme a página rola. Escreve direto no DOM para não
// re-renderizar a cada pixel.
export function BarraDeLeitura() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function atualizar() {
      const rolavel = document.documentElement.scrollHeight - window.innerHeight;
      const fracao = rolavel > 0 ? Math.min(1, Math.max(0, window.scrollY / rolavel)) : 0;
      if (ref.current) ref.current.style.scale = `${fracao} 1`;
    }

    atualizar();
    window.addEventListener("scroll", atualizar, { passive: true });
    // A altura muda quando imagens e vídeos carregam
    const tamanho = new ResizeObserver(atualizar);
    tamanho.observe(document.body);

    return () => {
      window.removeEventListener("scroll", atualizar);
      tamanho.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="absolute inset-x-0 -bottom-px h-[3px] origin-left"
      style={{ backgroundColor: "var(--accent)", scale: "0 1" }}
    />
  );
}
