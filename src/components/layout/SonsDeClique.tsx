"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { tocarSom } from "@/lib/sons";

// Todo botão toca uma bolha e todo card (data-som="cartao"), a bolha dupla; data-som="nenhum" cala o trecho (tem som
// próprio) e data-som="barra" (cabeçalho e menu do celular) usa o toque de «ativar sonido». Trocar de página sem passar por um deles (link de texto, voltar) toca o sopro. O admin é silencioso.
const COM_SOM = '[data-som], button, [role="button"], .btn-capa, a.canto-pilula, [data-som="barra"] a';

export function SonsDeClique() {
  const caminho = usePathname();
  const anterior = useRef(caminho);
  // O último clique já fez som: a troca de página que vier dele não sopra por cima
  const soouNoClique = useRef(false);

  useEffect(() => {
    if (anterior.current === caminho) return;
    anterior.current = caminho;
    const soou = soouNoClique.current;
    soouNoClique.current = false;
    if (!soou && !caminho.startsWith("/admin")) tocarSom("transicao");
  }, [caminho]);

  useEffect(() => {
    function aoClicar(e: MouseEvent) {
      soouNoClique.current = false;
      if (window.location.pathname.startsWith("/admin") || !(e.target instanceof Element)) return;
      // O mais próximo vence: um botão dentro de um card toca o som do botão
      const alvo = e.target.closest(COM_SOM);
      if (!alvo || alvo.matches(":disabled") || alvo.closest('[data-som="nenhum"]')) return;
      soouNoClique.current = true;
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
