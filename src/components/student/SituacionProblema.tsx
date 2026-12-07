"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { RichOrPlain } from "@/components/student/RichOrPlain";
import { textoSemHtml } from "@/lib/utils";
import { useIsMobile } from "@/hooks/useIsMobile";

// Cartão "Situación problema" no topo da página da UP (Oxígeno). O texto vem da descrição da UP (HTML do editor).
// Texto longo começa recolhido, para não empurrar as áreas para baixo, e abre com "Leer completa".
// Caracteres de texto puro a partir dos quais o cartão começa recolhido. No celular a coluna é estreita e o
// texto ocupa a tela inteira bem antes, então recolhe mais cedo
const LIMITE_RECOLHIDO = 320;
const LIMITE_RECOLHIDO_MOBILE = 140;

export function SituacionProblema({ texto }: { texto: string }) {
  const isMobile = useIsMobile();
  const longo = textoSemHtml(texto).length > (isMobile ? LIMITE_RECOLHIDO_MOBILE : LIMITE_RECOLHIDO);
  const [aberto, setAberto] = useState(false);
  const recolhido = longo && !aberto;

  return (
    <section
      className="rounded-xl p-5"
      style={{
        backgroundColor: "color-mix(in srgb, var(--accent) 6%, var(--bg-surface))",
        border: "1px solid color-mix(in srgb, var(--accent) 25%, var(--border))",
        borderLeft: "4px solid var(--accent)",
      }}
      aria-labelledby="situacion-problema-titulo"
    >
      <h2
        id="situacion-problema-titulo"
        className="text-[11px] font-bold uppercase tracking-[0.15em] mb-3"
        style={{ color: "var(--accent)" }}
      >
        Situación problema
      </h2>
      <div className="relative">
        <div
          className="text-sm overflow-hidden"
          style={{ color: "var(--text-secondary)", maxHeight: recolhido ? "7.5em" : undefined }}
        >
          <RichOrPlain text={texto} />
        </div>
        {/* Esmaece o fim do texto recolhido */}
        {recolhido && (
          <div
            className="absolute inset-x-0 bottom-0 h-10 pointer-events-none"
            style={{ background: "linear-gradient(to bottom, transparent, color-mix(in srgb, var(--accent) 6%, var(--bg-surface)))" }}
          />
        )}
      </div>
      {longo && (
        <button
          type="button"
          onClick={() => setAberto((v) => !v)}
          aria-expanded={aberto}
          className="mt-3 inline-flex items-center gap-1 text-xs font-semibold cursor-pointer"
          style={{ color: "var(--accent)" }}
        >
          {aberto ? "Mostrar menos" : "Leer completa"}
          <ChevronDown className="h-3.5 w-3.5 transition-transform" style={{ transform: aberto ? "rotate(180deg)" : undefined }} />
        </button>
      )}
    </section>
  );
}
