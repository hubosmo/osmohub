"use client";

import { useEffect, useRef, type ComponentProps } from "react";

// Marca o bloco com data-parado="true" enquanto está fora da tela; o CSS usa isso para pausar animações em ciclo
// (ver .mapa-pulso em globals.css). Mexe direto no atributo, sem estado, para não renderizar de novo.
export function PausaForaDaTela(props: ComponentProps<"div">) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observador = new IntersectionObserver(([entrada]) => {
      el.dataset.parado = entrada.isIntersecting ? "false" : "true";
    });
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  return <div ref={ref} {...props} />;
}
