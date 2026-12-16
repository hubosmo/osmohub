import { ArrowUp, BookOpen, ClipboardCheck, Images, PlayCircle, Repeat } from "lucide-react";
import type { ReactNode } from "react";
import type { PassoDoMetodo } from "@/lib/brand";
import { DesenhoDoPasso } from "./DesenhoDoPasso";
import { EsferaBolha } from "./EsferaBolha";

const ICONES: Record<PassoDoMetodo["id"], typeof PlayCircle> = { video: PlayCircle, articulo: BookOpen, atlas: Images, cuestionario: ClipboardCheck };

// «Así se estudia» como um mapa de caminho: os passos em bolhas ligadas por uma linha, cada um com um mini desenho,
// e uma volta ao começo (estudar é um ciclo). No computador o caminho corre na horizontal; no celular, na vertical.
// Sem JavaScript: a linha e as bolhas se desenham quando a seção aparece (CSS, ver .mapa-* em globals.css)
export function MapaDoMetodo({ passos, volta, titulo }: { passos: PassoDoMetodo[]; volta: string; titulo: ReactNode }) {
  return (
    <div className="flex flex-col gap-10 md:gap-12">
      {titulo}

      <div className="relative">
        {/* Linha do caminho: vertical no celular (pelo centro das bolhas), horizontal no computador */}
        <span aria-hidden="true" className="mapa-linha-y absolute bottom-6 left-6 top-6 w-0.5 -translate-x-1/2 rounded-full md:hidden" style={{ background: "linear-gradient(to bottom, var(--accent), color-mix(in srgb, var(--accent) 35%, transparent))" }} />
        <span aria-hidden="true" className="mapa-linha-x absolute left-[12.5%] right-[12.5%] top-[calc(9.5rem-1px)] hidden h-0.5 rounded-full md:block" style={{ background: "linear-gradient(to right, var(--accent), color-mix(in srgb, var(--accent) 35%, transparent))" }} />

        <ol className="relative grid gap-8 md:grid-cols-4 md:gap-0">
          {passos.map((passo, i) => (
            <li key={passo.id} className="grid grid-cols-[3rem_1fr] gap-x-4 gap-y-3 md:flex md:flex-col md:items-center md:gap-4 md:px-3 md:text-center">
              <span className="mapa-bolha relative z-10 col-start-1 row-span-2 row-start-1 shrink-0 md:order-2" style={{ "--vez": i } as React.CSSProperties}>
                <EsferaBolha icone={ICONES[passo.id]} />
              </span>
              <div className="col-start-2 row-start-1 flex flex-col gap-1 md:order-3">
                <p className="text-base font-bold" style={{ color: "var(--text-primary)" }}>{passo.acao}</p>
                <p className="text-sm leading-snug" style={{ color: "var(--text-secondary)" }}>{passo.texto}</p>
              </div>
              <DesenhoDoPasso passo={passo.id} className="mapa-desenho col-start-2 row-start-2 md:order-1" />
            </li>
          ))}
        </ol>

        {/* Volta ao começo: no computador, um laço pontilhado do último passo ao primeiro; no celular, só a frase */}
        <div className="mapa-volta mt-8 hidden md:block">
          <div className="relative mx-[12.5%] h-12 rounded-b-[2rem] border-x-2 border-b-2 border-dashed" style={{ borderColor: "color-mix(in srgb, var(--accent) 55%, transparent)" }}>
            <ArrowUp size={16} aria-hidden="true" className="absolute -left-[9px] -top-1" style={{ color: "var(--accent)" }} />
            <span className="absolute left-1/2 top-full inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-[var(--border)] px-4 py-2 text-sm font-semibold" style={{ color: "var(--text-primary)", backgroundColor: "var(--bg-elevated)" }}>
              <Repeat size={15} aria-hidden="true" style={{ color: "var(--accent)" }} />
              {volta}
            </span>
          </div>
        </div>
        <p className="mapa-volta mt-6 flex items-center gap-4 text-sm font-semibold md:hidden" style={{ color: "var(--text-primary)" }}>
          <span className="flex h-12 w-12 shrink-0 items-center justify-center"><Repeat size={18} aria-hidden="true" style={{ color: "var(--accent)" }} /></span>
          {volta}
        </p>
      </div>
    </div>
  );
}
