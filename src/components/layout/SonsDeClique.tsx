"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { tocarSom } from "@/lib/sons";

// Todo botão toca uma bolha e todo card (data-som="cartao"), a bolha dupla; data-som="nenhum" cala o trecho (tem som
// próprio) e data-som="barra" (cabeçalho e menu do celular) usa o toque de «ativar sonido». Toda troca de página
// sopra, logo depois do som do clique. O admin é silencioso.
const COM_SOM = '[data-som], button, [role="button"], .btn-capa, a.canto-pilula, [data-som="barra"] a';

// Tempo que o som do clique leva: o sopro espera isso, para um não cobrir o outro
const DURACAO_DO_CLIQUE_MS = 200;

export function SonsDeClique() {
  const caminho = usePathname();
  const anterior = useRef(caminho);
  const ultimoClique = useRef(-DURACAO_DO_CLIQUE_MS);

  // Sopro na troca de página (não no primeiro carregamento)
  useEffect(() => {
    if (anterior.current === caminho) return;
    anterior.current = caminho;
    if (caminho.startsWith("/admin")) return;
    const espera = Math.max(0, DURACAO_DO_CLIQUE_MS - (performance.now() - ultimoClique.current));
    const sopro = setTimeout(() => tocarSom("transicao"), espera);
    return () => clearTimeout(sopro);
  }, [caminho]);

  useEffect(() => {
    function aoClicar(e: MouseEvent) {
      if (window.location.pathname.startsWith("/admin") || !(e.target instanceof Element)) return;
      // O mais próximo vence: um botão dentro de um card toca o som do botão
      const alvo = e.target.closest(COM_SOM);
      if (!alvo || alvo.matches(":disabled") || alvo.closest('[data-som="nenhum"]')) return;
      ultimoClique.current = performance.now();
      // O cabeçalho usa o mesmo toque de «ativar sonido»
      if (alvo.closest('[data-som="barra"]')) tocarSom("selecao");
      else tocarSom(alvo.getAttribute("data-som") === "cartao" ? "cartao" : "clique");
    }
    // Na fase de captura: o som sai antes de o link trocar de página
    document.addEventListener("click", aoClicar, true);
    return () => document.removeEventListener("click", aoClicar, true);
  }, []);

  return null;
}
