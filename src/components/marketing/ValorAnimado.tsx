"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "framer-motion";
import { APICE_MS } from "./useFusao";

// Número que «rola» até o novo valor quando muda. Se a mudança fechou um par de matérias, espera o ápice da fusão
export function ValorAnimado({ valor, quantas, formatar }: { valor: number; quantas: number; formatar: (n: number) => string }) {
  const [mostrado, setMostrado] = useState(valor);
  const atual = useRef(valor);
  const antes = useRef(quantas);
  const reduzir = useReducedMotion();

  useEffect(() => {
    const fundiu = quantas > antes.current && quantas % 2 === 0;
    antes.current = quantas;
    const controle = animate(atual.current, valor, {
      duration: reduzir ? 0 : 0.5,
      delay: fundiu && !reduzir ? APICE_MS / 1000 : 0,
      ease: "easeOut",
      onUpdate: (n) => { atual.current = n; setMostrado(Math.round(n)); },
    });
    return () => controle.stop();
  }, [valor, quantas, reduzir]);

  return <>{formatar(mostrado)}</>;
}
