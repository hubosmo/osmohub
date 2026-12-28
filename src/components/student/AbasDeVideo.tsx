"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export type AbaDeVideo = {
  id: string;
  rotulo: string;
  icone: ReactNode;
  // Aba do conteúdo complementar (clase animada...): ganha a cor de destaque mesmo sem estar escolhida
  destaque?: boolean;
  conteudo: ReactNode;
};

// Seletor entre o vídeo principal e os complementares do tema. Só a aba escolhida fica montada,
// então só há um player (e um rastreador de "vídeo assistido") por vez. A aba complementar ainda não aberta chama a
// atenção uma vez, quando as abas chegam à tela (anel que pulsa e ícone que gira; desenho em globals.css)
export function AbasDeVideo({ abas }: { abas: AbaDeVideo[] }) {
  const [ativaId, setAtivaId] = useState(abas[0].id);
  const [abertas, setAbertas] = useState<string[]>([abas[0].id]);
  const ativa = abas.find((a) => a.id === ativaId) ?? abas[0];
  const lista = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = lista.current;
    if (!el) return;
    const observador = new IntersectionObserver(([entrada]) => {
      if (!entrada.isIntersecting) return;
      el.dataset.chamar = "";
      observador.disconnect();
    }, { rootMargin: "0px 0px -80px 0px" });
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  function abrir(id: string) {
    setAtivaId(id);
    setAbertas((atuais) => (atuais.includes(id) ? atuais : [...atuais, id]));
  }

  return (
    <div className="flex flex-col gap-5">
      <div ref={lista} role="tablist" aria-label="Versión del video" className="flex flex-wrap gap-2">
        {abas.map((aba) => {
          const escolhida = aba.id === ativa.id;
          const chama = aba.destaque && !abertas.includes(aba.id);
          return (
            <button
              key={aba.id}
              type="button"
              role="tab"
              aria-selected={escolhida}
              onClick={() => abrir(aba.id)}
              className={`btn-capa inline-flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold ${escolhida ? "text-white" : ""} ${chama ? "aba-chama" : ""}`}
              style={
                escolhida
                  ? { backgroundColor: "var(--accent)", borderColor: "var(--accent)" }
                  : { borderColor: aba.destaque ? "var(--accent)" : "var(--border)", color: aba.destaque ? "var(--accent)" : "var(--text-secondary)" }
              }
            >
              {aba.icone}
              {aba.rotulo}
            </button>
          );
        })}
      </div>
      <div role="tabpanel">{ativa.conteudo}</div>
    </div>
  );
}
