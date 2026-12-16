"use client";

import { useMemo } from "react";
import { ArtigoRenderer } from "@/components/editor/ArtigoRenderer";
import { TEXTO_DO_EXEMPLO, TERMOS_DO_EXEMPLO } from "@/lib/exemplo-artigo";
import { marcarTermo, paraTiptap } from "@/lib/importacao/converter";

const TERMOS = Object.fromEntries(TERMOS_DO_EXEMPLO.map((t) => [t.termo, t]));

// Um trecho de artigo de verdade, com rolagem própria e os termos que abrem a definição, como na plataforma
export function ArtigoDoExemplo({ materia, cor }: { materia: string; cor: string }) {
  const conteudo = useMemo(() => {
    const doc = paraTiptap(TEXTO_DO_EXEMPLO);
    for (const t of TERMOS_DO_EXEMPLO) marcarTermo(doc, t.termo, t.termo);
    return doc;
  }, []);

  return (
    <div data-preenche className="flex h-full min-h-0 w-full flex-col gap-2">
      <p className="text-center text-xs" style={{ color: "var(--text-muted)" }}>Tocá las palabras marcadas para ver su definición.</p>
      <div tabIndex={0} role="region" aria-label="Fragmento del artículo" className="rolagem-sistema min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-xl border border-[var(--border)] px-4 pb-6 pt-1 text-sm sm:px-6">
        <ArtigoRenderer content={conteudo} termos={TERMOS} contexto={{ rotulo: materia, cor }} />
      </div>
    </div>
  );
}
