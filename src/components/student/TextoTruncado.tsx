"use client";

import { useRef, useState, type CSSProperties } from "react";
import { DicaFlutuante, posicionarDica, type PosicaoDaDica } from "@/components/ui/Dica";

// Texto de uma linha só que termina em «…» e, ao passar o mouse, mostra o texto inteiro numa dica no estilo do sistema.
// A dica só aparece quando o texto está mesmo cortado (e mora no <body>, ver ui/Dica). Leitores de tela leem o texto
// inteiro, que continua no HTML.
export function TextoTruncado({ texto, className = "", style }: { texto: string; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [posicao, setPosicao] = useState<PosicaoDaDica | null>(null);

  function abrir() {
    const el = ref.current;
    if (el && el.scrollWidth > el.clientWidth) setPosicao(posicionarDica(el.getBoundingClientRect()));
  }

  return (
    <>
      <span ref={ref} className={`block truncate ${className}`} style={style} onMouseEnter={abrir} onMouseLeave={() => setPosicao(null)}>
        {texto}
      </span>
      {posicao && <DicaFlutuante texto={texto} posicao={posicao} />}
    </>
  );
}
