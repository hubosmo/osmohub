import { useCallback, useRef } from "react";
import { useReducedMotion } from "framer-motion";

const SUAVE = "cubic-bezier(0.23, 1, 0.32, 1)";

// O transform que leva o elemento, do lugar onde está, até o retângulo `alvo`
export function ate(el: HTMLElement, alvo: DOMRect) {
  const aqui = el.getBoundingClientRect();
  const x = alvo.left + alvo.width / 2 - (aqui.left + aqui.width / 2);
  const y = alvo.top + alvo.height / 2 - (aqui.top + aqui.height / 2);
  return `translate(${x}px, ${y}px) scale(${alvo.width / aqui.width})`;
}

// A capa do popup parte de onde estava o cartão e cresce até o lugar dela; `voltar` faz o caminho contrário.
// `origem` null (celular, onde o popup sobe de baixo) deixa a capa parada
export function useVooDaCapa(origem: DOMRect | null) {
  const reduzir = useReducedMotion();
  const capa = useRef<HTMLDivElement | null>(null);

  const pousar = useCallback((el: HTMLDivElement | null) => {
    capa.current = el;
    if (!el || !origem || reduzir) return;
    el.getAnimations().forEach((animacao) => animacao.cancel()); // mede o lugar final, sem um voo anterior no meio
    el.animate([{ transform: ate(el, origem) }, { transform: "none" }], { duration: 420, easing: SUAVE });
  }, [origem, reduzir]);

  const voltar = useCallback(() => {
    const el = capa.current;
    if (!el || !origem || reduzir) return;
    el.animate([{ transform: "none" }, { transform: ate(el, origem) }], { duration: 300, easing: SUAVE, fill: "forwards" });
  }, [origem, reduzir]);

  return { pousar, voltar };
}
