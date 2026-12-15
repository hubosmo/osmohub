import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

// Tempos da fusão, em ms desde o toque: a carta chega, o carrinho treme cada vez mais e no ápice os átomos se juntam.
// O CSS (.funde-atomo, .surge-no-apice) e o som «premio» usam os mesmos tempos
export const CHEGADA_MS = 430;
export const APICE_MS = 1100;

// Tremor do carrinho quando entra uma matéria: de leve com uma sozinha; crescendo até o ápice quando fecha um par
export function useFusao(quantas: number) {
  const caixa = useRef<HTMLDivElement>(null);
  const antes = useRef(quantas);
  const reduzir = useReducedMotion();

  useEffect(() => {
    const entrou = quantas > antes.current;
    antes.current = quantas;
    const el = caixa.current;
    if (!el || !entrou || reduzir) return;

    const fusao = quantas % 2 === 0;
    const passos = fusao ? 20 : 8;
    const forca = fusao ? 9 : 2.5;
    // Vai e volta; na fusão a força cresce do começo ao fim, numa carta sozinha ela vai sumindo
    const quadros = Array.from({ length: passos + 1 }, (_, i) => {
      const x = i === 0 || i === passos ? 0 : (i % 2 ? 1 : -1) * forca * (fusao ? i / passos : 1 - i / passos);
      return { translate: `${x.toFixed(2)}px 0`, rotate: `${(x / 6).toFixed(2)}deg` };
    });
    const tremor = el.animate(quadros, { delay: CHEGADA_MS, duration: fusao ? APICE_MS - CHEGADA_MS : 280 });
    const estalo = fusao
      ? el.animate([{ scale: 1.07, boxShadow: "0 0 60px color-mix(in srgb, var(--accent) 80%, transparent)" }, { scale: 1, boxShadow: "0 0 0 transparent" }], { delay: APICE_MS, duration: 450, easing: "ease-out" })
      : null;
    return () => { tremor.cancel(); estalo?.cancel(); };
  }, [quantas, reduzir]);

  return caixa;
}
