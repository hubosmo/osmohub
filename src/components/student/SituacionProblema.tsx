"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { RichOrPlain } from "@/components/student/RichOrPlain";
import { textoSemHtml } from "@/lib/utils";
import { useIsMobile } from "@/hooks/useIsMobile";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { fonteCapa } from "./fonte-capa";

// Cartão "Situación problema" no topo da página da UP (Oxígeno). O texto vem da descrição da UP (HTML do editor).
// Texto longo começa recolhido, para não empurrar as áreas para baixo, e abre com "Leer completa".
// Caracteres de texto puro a partir dos quais o cartão começa recolhido. No celular a coluna é estreita e o
// texto ocupa a tela inteira bem antes, então recolhe mais cedo
const LIMITE_RECOLHIDO = 320;
const LIMITE_RECOLHIDO_MOBILE = 140;

// `compacto`: caixa estreita, ao lado de outra coisa (popup de UP no celular): texto menor enquanto recolhido.
// `onAlternar` avisa quem está em volta que o texto abriu ou fechou
export function SituacionProblema({ texto, compacto = false, onAlternar }: { texto: string; compacto?: boolean; onAlternar?: (aberto: boolean) => void }) {
  const isMobile = useIsMobile();
  const longo = textoSemHtml(texto).length > (isMobile ? LIMITE_RECOLHIDO_MOBILE : LIMITE_RECOLHIDO);
  const [aberto, setAberto] = useState(false);
  const recolhido = longo && !aberto;
  const apertado = compacto && !aberto;

  function alternar() {
    setAberto(!aberto);
    onAlternar?.(!aberto);
  }

  return (
    <section
      // A margem de cima abre espaço para o selo, que fica montado na borda
      // Ao lado da capa ela entra pela direita, ao encontro da capa (a classe não muda ao abrir, para não repetir)
      className={`${compacto ? "entra-lado [--de:24px]" : "entra"} relative mt-4 rounded-2xl ${apertado ? "flex flex-1 flex-col px-3 pt-6 pb-3" : "px-5 pt-9 pb-5"}`}
      style={{ ...VIDRO_FOSCO, border: "1px solid var(--border)" }}
      aria-labelledby="situacion-problema-titulo"
    >
      <h2
        id="situacion-problema-titulo"
        className={`titulo-capa titulo-capa-selo absolute top-0 -translate-y-1/2 ${apertado ? "left-3" : "left-5"} ${fonteCapa.className}`}
      >
        <span className="titulo-capa-cima"><span className="texto-reflexo">situación</span></span>{" "}
        <span className="titulo-capa-baixo"><span className="texto-reflexo">problema</span></span>
      </h2>

      <span
        aria-hidden
        className="pointer-events-none absolute right-4 top-1 select-none text-7xl font-bold leading-none"
        style={{ color: "var(--accent)", opacity: 0.22 }}
      >
        “
      </span>

      <div
        className={`situacion-texto relative overflow-hidden ${apertado ? "text-xs leading-[1.6]" : "text-[15px] leading-[1.8]"}`}
        style={{
          color: "var(--text-secondary)",
          maxHeight: recolhido ? (compacto ? "9em" : "7.2em") : undefined,
          // Esmaece o fim do texto recolhido (máscara: o fundo é translúcido, não há cor sólida para cobrir)
          maskImage: recolhido ? "linear-gradient(to bottom, black 55%, transparent)" : undefined,
          WebkitMaskImage: recolhido ? "linear-gradient(to bottom, black 55%, transparent)" : undefined,
        }}
      >
        <RichOrPlain text={texto} />
      </div>
      {longo && (
        <button
          type="button"
          onClick={alternar}
          aria-expanded={aberto}
          className={`${apertado ? "mt-auto self-start pt-2" : "mt-3"} inline-flex items-center gap-1 text-xs font-semibold cursor-pointer`}
          style={{ color: "var(--accent)" }}
        >
          {aberto ? "Mostrar menos" : "Leer completa"}
          <ChevronDown className="h-3.5 w-3.5 transition-transform" style={{ transform: aberto ? "rotate(180deg)" : undefined }} />
        </button>
      )}
    </section>
  );
}
