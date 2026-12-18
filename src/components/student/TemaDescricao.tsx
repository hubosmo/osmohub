"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

// Descrição curta do card do tema: uma linha só, para os cards terem a mesma altura. Quando o texto não cabe e
// `expande` está ligado (PC), aparece «Ver más» ao lado: ao clicar, a descrição se abre inteira dentro do próprio
// card (e «Ver menos» a recolhe), sem cobrir nada e sem mudar nada enquanto o aluno só navega pela lista. No celular
// o card é um link e a descrição completa aparece no cabeçalho do tema.
export function TemaDescricao({ texto, expande }: { texto: string | null; expande: boolean }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [cortado, setCortado] = useState(false);
  const [aberto, setAberto] = useState(false);
  // Aberto o texto cabe, então a medição só vale com a descrição recolhida
  const abertoRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // O observador avisa ao começar a observar e a cada mudança de largura (janela, barra lateral)
    let largura = -1;
    const observador = new ResizeObserver(() => {
      if (abertoRef.current || el.clientWidth === largura) return;
      largura = el.clientWidth;
      setCortado(el.scrollWidth > el.clientWidth + 1);
    });
    observador.observe(el);
    return () => observador.disconnect();
  }, [texto]);

  const temBotao = expande && cortado && !!texto;

  return (
    // Sempre reserva a linha, mesmo sem descrição, para os cards terem a mesma altura
    <div className="mt-0.5 flex min-h-4 items-start gap-2">
      <p
        ref={ref}
        className={`min-w-0 flex-1 overflow-hidden text-xs leading-4 transition-[max-height] duration-200 ease-out motion-reduce:transition-none ${aberto ? "max-h-40" : "max-h-4 truncate"}`}
        style={{ color: aberto ? "var(--text-secondary)" : "var(--text-muted)" }}
      >
        {texto}
      </p>
      {temBotao && (
        <button
          type="button"
          aria-expanded={aberto}
          onClick={(e) => {
            // O card inteiro é um link: o botão só abre ou fecha a descrição
            e.preventDefault();
            e.stopPropagation();
            abertoRef.current = !aberto;
            setAberto(!aberto);
          }}
          className="flex shrink-0 cursor-pointer items-center gap-0.5 text-[11px] font-semibold leading-4"
          style={{ color: "var(--tema-cor)" }}
        >
          {aberto ? "Ver menos" : "Ver más"}
          <ChevronDown className={`h-3 w-3 transition-transform duration-200 ${aberto ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
