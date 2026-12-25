"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useArrastarParaRolar } from "@/hooks/useArrastarParaRolar";

// Os vídeos de uma matéria numa fileira só, que desliza para o lado: com muitos, a página não cresce. Mostra 3 por vez
// no computador e 2 na tela média e no celular (a borda esfumada avisa que há mais). Rola com o dedo, arrastando
// com o mouse ou pelas setas, que aparecem só quando há o que ver daquele lado.
// `gradeNoComputador`: a fileira é só do celular; a partir de `sm` vira grade (usado em «Continúa tu estudio»).
export function FileiraDeVideos({ rotulo, children, gradeNoComputador = false }: { rotulo: string; children: ReactNode[]; gradeNoComputador?: boolean }) {
  const fileira = useArrastarParaRolar<HTMLUListElement>();
  const [mais, setMais] = useState({ antes: false, depois: false });

  const medir = useCallback(() => {
    const el = fileira.current;
    if (el) setMais({ antes: el.scrollLeft > 4, depois: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  }, [fileira]);

  useEffect(() => {
    const el = fileira.current;
    if (!el) return;
    const observador = new ResizeObserver(medir); // também mede na primeira vez
    observador.observe(el);
    return () => observador.disconnect();
  }, [fileira, medir]);

  const andar = (sentido: number) => fileira.current?.scrollBy({ left: sentido * fileira.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <div className="relative">
      <ul ref={fileira} onScroll={medir} aria-label={rotulo} className={`fileira-esfumada scrollbar-none flex snap-x gap-3 overflow-x-auto px-1 py-1.5 ${gradeNoComputador ? "sm:grid sm:grid-cols-2 sm:gap-2.5 sm:overflow-visible sm:p-0 lg:grid-cols-3" : ""}`}>
        {children.map((filho, i) => (
          <li key={i} className={`w-[calc((100%-0.75rem)/2)] shrink-0 snap-start [&>*]:h-full ${gradeNoComputador ? "sm:w-auto sm:min-w-0" : "lg:w-[calc((100%-1.5rem)/3)]"}`}>{filho}</li>
        ))}
      </ul>
      {([["antes", -1, ChevronLeft, "Anteriores", "left-1"], ["depois", 1, ChevronRight, "Siguientes", "right-1"]] as const).map(([lado, sentido, Seta, texto, posicao]) => mais[lado] && (
        <button key={lado} type="button" onClick={() => andar(sentido)} aria-label={texto} className={`absolute top-1/3 hidden h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[var(--border)] md:flex ${posicao}`} style={{ backgroundColor: "var(--bg-elevated)", color: "var(--text-primary)" }}>
          <Seta size={18} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
