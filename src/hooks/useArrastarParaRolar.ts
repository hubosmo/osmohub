"use client";

import { useEffect, useRef } from "react";

// Fileira horizontal que rola ao arrastar com o mouse (no toque o navegador já rola sozinho).
// Um arrasto de mais de 5px não vira clique nos botões de dentro. Marca data-esq / data-dir quando ainda há conteúdo
// escondido de cada lado, para o CSS (.fileira-esfumada) esfumar só a borda que está cortando.
// Use: <div ref={ref} className="fileira-esfumada overflow-x-auto">.
export function useArrastarParaRolar<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let apertado = false;
    let arrastou = false;
    let inicioX = 0;
    let inicioRolagem = 0;

    function aoApertar(e: PointerEvent) {
      if (e.pointerType !== "mouse" || e.button !== 0 || !el) return;
      apertado = true;
      arrastou = false;
      inicioX = e.clientX;
      inicioRolagem = el.scrollLeft;
    }
    function aoMover(e: PointerEvent) {
      if (!apertado || !el) return;
      const dx = e.clientX - inicioX;
      if (!arrastou && Math.abs(dx) > 5) {
        arrastou = true;
        el.setPointerCapture(e.pointerId);
        el.style.cursor = "grabbing";
      }
      if (arrastou) el.scrollLeft = inicioRolagem - dx;
    }
    function aoSoltar() {
      apertado = false;
      if (el) el.style.cursor = "";
    }
    // Depois de arrastar, o clique que o navegador solta no botão é descartado
    function aoClicar(e: MouseEvent) {
      if (!arrastou) return;
      e.preventDefault();
      e.stopPropagation();
      arrastou = false;
    }
    function aoArrastarImagem(e: DragEvent) {
      e.preventDefault();
    }

    // Atributos direto no DOM (sem estado): rolar não precisa renderizar de novo
    function atualizarBordas() {
      if (!el) return;
      const resto = el.scrollWidth - el.clientWidth - el.scrollLeft;
      el.toggleAttribute("data-esq", el.scrollLeft > 1);
      el.toggleAttribute("data-dir", resto > 1);
    }
    atualizarBordas();
    const observador = new ResizeObserver(atualizarBordas);
    observador.observe(el);
    el.addEventListener("scroll", atualizarBordas, { passive: true });
    el.addEventListener("pointerdown", aoApertar);
    el.addEventListener("pointermove", aoMover);
    el.addEventListener("pointerup", aoSoltar);
    el.addEventListener("pointercancel", aoSoltar);
    el.addEventListener("click", aoClicar, true);
    el.addEventListener("dragstart", aoArrastarImagem);
    return () => {
      observador.disconnect();
      el.removeEventListener("scroll", atualizarBordas);
      el.removeEventListener("pointerdown", aoApertar);
      el.removeEventListener("pointermove", aoMover);
      el.removeEventListener("pointerup", aoSoltar);
      el.removeEventListener("pointercancel", aoSoltar);
      el.removeEventListener("click", aoClicar, true);
      el.removeEventListener("dragstart", aoArrastarImagem);
    };
  }, []);

  return ref;
}
