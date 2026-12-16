"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import type { PerguntaDaPortada } from "@/lib/brand";

// Perguntas frequentes em acordeão: uma resposta aberta por vez. As linhas dividem uma só superfície de vidro
// (várias com desfoque pesariam no celular). A altura anima pela técnica das linhas do grid (.pergunta-resposta)
export function ListaDePerguntas({ itens }: { itens: PerguntaDaPortada[] }) {
  const base = useId();
  const [aberta, setAberta] = useState<number | null>(null);

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border)]" style={VIDRO_FOSCO}>
      {itens.map((item, i) => {
        const aberto = aberta === i;
        return (
          <div key={item.pergunta} className={i > 0 ? "border-t border-[var(--border)]" : undefined}>
            <h3>
              <button
                type="button"
                id={`${base}-p${i}`}
                aria-expanded={aberto}
                aria-controls={`${base}-r${i}`}
                onClick={() => setAberta(aberto ? null : i)}
                className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--accent)]"
                style={{ color: "var(--text-primary)" }}
              >
                {item.pergunta}
                <ChevronDown
                  className="pergunta-seta h-4 w-4 shrink-0"
                  aria-hidden="true"
                  style={{ color: "var(--accent)", transform: aberto ? "rotate(180deg)" : undefined }}
                />
              </button>
            </h3>
            <div id={`${base}-r${i}`} role="region" aria-labelledby={`${base}-p${i}`} className="pergunta-resposta" data-aberta={aberto} inert={!aberto}>
              <div className="min-h-0 overflow-hidden">
                <div className="space-y-3 px-5 pb-5 text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                  <p>{item.resposta}</p>
                  {item.itens && (
                    <ul className="space-y-1.5">
                      {item.itens.map((texto) => (
                        <li key={texto} className="flex items-start gap-2.5">
                          <span aria-hidden="true" className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: "var(--accent)" }} />
                          <span style={{ color: "var(--text-primary)" }}>{texto}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {item.fecho && <p>{item.fecho}</p>}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
