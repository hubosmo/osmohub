import { ArrowUp, Repeat } from "lucide-react";
import type { ReactNode } from "react";
import type { PassoDoMetodo } from "@/lib/brand";
import { MapaEmAbas } from "./MapaEmAbas";
import { DesenhoDoPasso } from "./DesenhoDoPasso";
import { EsferaBolha } from "./EsferaBolha";
import { ExemploDoPassoBotao } from "./ExemploDoPassoBotao";
import { PausaForaDaTela } from "./PausaForaDaTela";
import { ICONES_DOS_PASSOS } from "./icones-dos-passos";

// «Así se estudia» como um mapa de caminho: os passos em bolhas ligadas por uma linha, cada um com um mini desenho,
// e uma volta ao começo (estudar é um ciclo). No computador o caminho corre na horizontal, com tudo à vista (sem
// JavaScript: a linha e as bolhas se desenham quando a seção aparece, CSS em .mapa-* de globals.css). No celular, um
// passo por vez em abas (MapaEmAbas), porque quatro passos empilhados ocupavam mais de duas telas
export function MapaDoMetodo({ passos, unidad, volta, titulo }: { passos: PassoDoMetodo[]; unidad: string; volta: string; titulo: ReactNode }) {
  return (
    <div className="flex flex-col gap-8 md:gap-12">
      {titulo}

      <div className="md:hidden"><MapaEmAbas passos={passos} unidad={unidad} volta={volta} /></div>

      <PausaForaDaTela className="relative hidden md:block">
        {/* Linha do caminho, pelo centro das bolhas */}
        <span aria-hidden="true" className="mapa-linha-x absolute left-[12.5%] right-[12.5%] top-[calc(13.25rem-1px)] h-0.5 rounded-full" style={{ background: "linear-gradient(to right, var(--accent), color-mix(in srgb, var(--accent) 35%, transparent))" }} />
        {/* Pulso de luz: corre pela linha e, depois, pela volta */}
        <span aria-hidden="true" className="absolute left-[12.5%] right-[12.5%] top-[calc(13.25rem-1px)] h-0.5"><span className="mapa-pulso mapa-pulso-x" /></span>

        <ol className="relative grid grid-cols-4">
          {passos.map((passo, i) => (
            <li key={passo.id} className="mapa-passo flex flex-col items-center gap-4 px-3 text-center">
              <span className="mapa-bolha relative z-10 order-2 shrink-0" style={{ "--vez": i } as React.CSSProperties}>
                <EsferaBolha icone={ICONES_DOS_PASSOS[passo.id]} />
              </span>
              <div className="order-3 flex flex-col gap-1">
                <p className="text-base font-bold" style={{ color: "var(--text-primary)" }}>{passo.acao}</p>
                <p className="text-sm leading-snug" style={{ color: "var(--text-secondary)" }}>{passo.texto}</p>
              </div>
              <ExemploDoPassoBotao passo={passo} unidad={unidad} passos={passos} className="mapa-desenho order-1" style={{ "--vez": i } as React.CSSProperties}>
                <DesenhoDoPasso passo={passo.id} vez={i} />
              </ExemploDoPassoBotao>
            </li>
          ))}
        </ol>

        {/* Volta ao começo: um laço do último passo ao primeiro, com a frase no meio */}
        <div className="mapa-volta mt-6">
          <div className="mapa-volta-laco relative mx-[12.5%] h-14 rounded-b-[2.5rem] border-x-2 border-b-2" style={{ borderColor: "color-mix(in srgb, var(--accent) 70%, transparent)" }}>
            <ArrowUp size={24} strokeWidth={2.5} aria-hidden="true" className="absolute -left-[13px] -top-2" style={{ color: "var(--accent)" }} />
            <span aria-hidden="true" className="mapa-pulso mapa-pulso-volta" />
            <span className="absolute left-1/2 top-full inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-[var(--border)] px-4 py-2 text-sm font-semibold" style={{ color: "var(--text-primary)", backgroundColor: "var(--bg-elevated)" }}>
              <Repeat size={15} aria-hidden="true" style={{ color: "var(--accent)" }} />
              {volta}
            </span>
          </div>
        </div>
      </PausaForaDaTela>
    </div>
  );
}
