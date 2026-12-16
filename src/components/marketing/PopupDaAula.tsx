"use client";

import Link from "next/link";
import { useState } from "react";
import { X } from "lucide-react";
import { fonteCapa } from "@/components/student/fonte-capa";
import { TituloCapa } from "@/components/student/TituloCapa";
import { EsferaDaMateria } from "@/components/student/EsferaDaMateria";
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

// Uma pequena amostra da plataforma: o tema (no estilo das capas), a matéria e a unidade e, em abas, o exemplo de cada passo (quem abre um vê os quatro)
export function PopupDaAula({ unidad, passos, inicial, onFechar }: Props) {
  const [ativo, setAtivo] = useState(inicial);
  const comExemplo = passos.filter((p) => p.exemplo);
  const exemplo = comExemplo.find((p) => p.id === ativo)?.exemplo;
  const cor = exemplo?.cor ?? "var(--accent)";
  const sigla = MARCA.portada?.metodo?.sigla;

  return (
    <div className="flex flex-col gap-4 p-4 text-left sm:p-6">
      <div className="flex items-start justify-between gap-3">
        {/* Numa linha só: o nome da aula, a matéria e de onde ela é. No celular quebra para baixo */}
        {exemplo && (
          <div key={ativo} className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-3">
            {/* No celular o nome fica sempre numa linha própria: o popup tem a mesma altura em todas as abas */}
            <div className="w-full sm:w-auto">
              {MARCA.recursos.tituloCapa
                ? <TituloCapa como="h2" nome={exemplo.tema} className="titulo-capa-aula mx-0" corBaixo={cor} palavrasEmBaixo={exemplo.tema.split(" ").length > 2 ? 2 : 1} />
                : <h2 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>{exemplo.tema}</h2>}
            </div>
            <span className="inline-flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
              <EsferaDaMateria nome={exemplo.materia} cor={cor} ativa pequena />
              {exemplo.materia}
            </span>
            <span className={`${fonteCapa.className} rounded-full px-3 py-1 text-sm text-white`} style={{ backgroundColor: "var(--accent)" }}>{sigla ? `${sigla} - ${unidad}` : unidad}</span>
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
      {/* Todas as abas com o tamanho do vídeo, para o popup não pular na troca. No celular o vídeo é baixo demais
          para ler, então a altura é fixa. O que não cabe rola por dentro */}
      {exemplo && (
        <div key={ativo} role="tabpanel" className="relative h-[22rem] sm:aspect-video sm:h-auto">
          <div className="rolagem-sistema absolute inset-0 flex flex-col overflow-y-auto overflow-x-hidden">
            <div className="my-auto flex w-full flex-col [&:has([data-preenche])]:h-full"><ConteudoDoExemplo exemplo={exemplo} /></div>
          </div>
        </div>
      )}

      <div className="flex flex-col items-center gap-3 border-t border-[var(--border)] pt-4 text-center sm:flex-row sm:justify-between sm:text-left">
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Esto es un fragmento. La clase completa está en la plataforma.</p>
        <Link href="/cadastro" className="btn-capa shrink-0 rounded-full px-6 py-2.5 text-sm font-bold text-white" style={{ backgroundColor: "var(--accent)" }}>Probá gratis</Link>
      </div>
    </div>
  );
}
