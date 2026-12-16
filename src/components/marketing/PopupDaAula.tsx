"use client";

import Link from "next/link";
import { useState } from "react";
import { X } from "lucide-react";
import { fonteCapa } from "@/components/student/fonte-capa";
import { TituloCapa } from "@/components/student/TituloCapa";
import { MARCA, type PassoDoMetodo } from "@/lib/brand";
import { ConteudoDoExemplo } from "./ConteudoDoExemplo";
import { ICONES_DOS_PASSOS } from "./icones-dos-passos";

const NOMES: Record<PassoDoMetodo["id"], string> = { video: "Video", articulo: "Artículo", atlas: "Atlas", cuestionario: "Cuestionario" };

interface Props {
  unidad: string;
  passos: PassoDoMetodo[];
  inicial: PassoDoMetodo["id"];
  onFechar: () => void;
}

// Uma pequena amostra da plataforma: a unidade, a matéria e o tema (no estilo das capas) e, em abas, o exemplo de cada passo (quem abre um vê os quatro)
export function PopupDaAula({ unidad, passos, inicial, onFechar }: Props) {
  const [ativo, setAtivo] = useState(inicial);
  const comExemplo = passos.filter((p) => p.exemplo);
  const exemplo = comExemplo.find((p) => p.id === ativo)?.exemplo;

  return (
    <div className="flex flex-col gap-4 p-4 text-left sm:p-6">
      <div className="flex items-start justify-between gap-3">
        {exemplo && (
          <div key={ativo} className="flex flex-col items-start gap-2">
            <p className="flex flex-wrap items-center gap-2 text-sm">
              <span className={`${fonteCapa.className} rounded-full px-3 py-1 text-white`} style={{ backgroundColor: "var(--accent)" }}>{unidad}</span>
              <span className="inline-flex items-center gap-2 rounded-full border-2 px-3 py-0.5 font-semibold" style={{ borderColor: exemplo.cor ?? "var(--accent)", color: "var(--text-primary)" }}>
                <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: exemplo.cor ?? "var(--accent)" }} />
                {exemplo.materia}
              </span>
            </p>
            {MARCA.recursos.tituloCapa ? <TituloCapa como="h2" nome={exemplo.tema} className="mx-0 text-2xl" /> : <h2 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>{exemplo.tema}</h2>}
          </div>
        )}
        <button type="button" onClick={onFechar} aria-label="Cerrar" className="cursor-pointer rounded-full p-2" style={{ color: "var(--text-secondary)" }}><X size={20} /></button>
      </div>

      <div role="tablist" aria-label="Ejemplos" className="grid grid-cols-4 gap-1 rounded-3xl p-1 sm:rounded-full" style={{ backgroundColor: "var(--bg-elevated)" }}>
        {comExemplo.map((passo) => {
          const Icone = ICONES_DOS_PASSOS[passo.id];
          const escolhida = passo.id === ativo;
          return (
            <button key={passo.id} type="button" role="tab" aria-selected={escolhida} onClick={() => setAtivo(passo.id)} className={`flex cursor-pointer flex-col items-center gap-1 rounded-3xl px-1 py-2 sm:rounded-full text-xs font-semibold sm:flex-row sm:justify-center sm:gap-2 sm:text-sm ${escolhida ? "text-white" : ""}`} style={escolhida ? { backgroundColor: "var(--accent)" } : { color: "var(--text-secondary)" }}>
              <Icone size={16} aria-hidden="true" />
              {NOMES[passo.id]}
            </button>
          );
        })}
      </div>

      {/* key: trocar de aba desmonta o anterior, então o vídeo para e o cuestionario volta ao começo */}
      {exemplo && <div key={ativo} role="tabpanel"><ConteudoDoExemplo exemplo={exemplo} /></div>}

      <div className="flex flex-col items-center gap-3 border-t border-[var(--border)] pt-4 text-center sm:flex-row sm:justify-between sm:text-left">
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Esto es un fragmento. La clase completa está en la plataforma.</p>
        <Link href="/cadastro" className="btn-capa shrink-0 rounded-full px-6 py-2.5 text-sm font-bold text-white" style={{ backgroundColor: "var(--accent)" }}>Probá gratis</Link>
      </div>
    </div>
  );
}
