"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CartaoDaMateria } from "./CartaoDaMateria";
import type { MateriaDoPlano } from "./MontePlano";

// As capas das matérias numa fileira só, que desliza para o lado quando não cabem: com muitas, a seção não cresce.
// As setas aparecem só quando há o que ver daquele lado
export function FileiraDeMaterias({ materias, escolhidas, onAlternar }: { materias: MateriaDoPlano[]; escolhidas: string[]; onAlternar: (materia: MateriaDoPlano, cartao: HTMLElement) => void }) {
  const fileira = useRef<HTMLUListElement>(null);
  const [mais, setMais] = useState({ antes: false, depois: false });

  function medir() {
    const el = fileira.current;
    if (el) setMais({ antes: el.scrollLeft > 4, depois: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  }

  useEffect(() => {
    if (!fileira.current) return;
    const observador = new ResizeObserver(medir); // também mede na primeira vez
    observador.observe(fileira.current);
    return () => observador.disconnect();
  }, []);

  const andar = (sentido: number) => fileira.current?.scrollBy({ left: sentido * fileira.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <div className="relative w-full">
      <ul ref={fileira} onScroll={medir} className="flex snap-x gap-3 overflow-x-auto px-2 py-2 [scrollbar-width:none] md:gap-4">
        {materias.map((materia, i) => (
          // As margens automáticas nas pontas centralizam a fileira quando ela cabe
          <li key={materia.nome} className="shrink-0 snap-start first:ml-auto last:mr-auto">
            <CartaoDaMateria materia={materia} ordem={i} escolhida={escolhidas.includes(materia.nome)} onAlternar={(cartao) => onAlternar(materia, cartao)} />
          </li>
        ))}
      </ul>
      {([["antes", -1, ChevronLeft, "Anteriores", "left-0"], ["depois", 1, ChevronRight, "Siguientes", "right-0"]] as const).map(([lado, sentido, Seta, rotulo, posicao]) => mais[lado] && (
        <button key={lado} type="button" onClick={() => andar(sentido)} aria-label={rotulo} className={`absolute top-1/2 hidden h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] md:flex ${posicao}`} style={{ backgroundColor: "var(--bg-elevated)", color: "var(--text-primary)" }}>
          <Seta size={20} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
