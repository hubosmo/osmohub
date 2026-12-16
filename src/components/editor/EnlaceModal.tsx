"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Modal } from "@/components/ui/Modal";
import { buscarTemasDoEnlace } from "@/lib/actions/content-glossario";
import type { TemaParaEnlazar } from "@/lib/db/glossario";
import { CAMPO, ESTILO_CAMPO, EscolherDefinicao } from "./EscolherDefinicao";

export type EnlaceEscolhido = { tipo: "temaLink"; topicoId: string } | { tipo: "definicion"; termoId: string };

interface Props {
  textoSelecionado: string;
  // Marca que o termo já tem, para abrir na aba certa e permitir tirar
  temaAtual?: string;
  termoAtual?: string;
  onAplicar: (enlace: EnlaceEscolhido) => void;
  onQuitar: () => void;
  onFechar: () => void;
}

const ATRASO_DA_BUSCA_MS = 300;

export function EnlaceModal({ textoSelecionado, temaAtual, termoAtual, onAplicar, onQuitar, onFechar }: Props) {
  const [aba, setAba] = useState<"tema" | "definicion">(temaAtual ? "tema" : "definicion");

  return (
    <Modal open onClose={onFechar} label="Enlazar término" maxWidth="max-w-lg" panelClassName="max-h-[90dvh] overflow-y-auto">
      <div className="flex flex-col gap-3 p-5">
        <h3 className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>Enlazar «{textoSelecionado}»</h3>
        <div className="grid grid-cols-2 gap-1 rounded-full p-1" style={{ backgroundColor: "var(--bg-elevated)" }}>
          {([["definicion", "Ver definición"], ["tema", "Ir a un tema"]] as const).map(([valor, rotulo]) => (
            <button key={valor} type="button" onClick={() => setAba(valor)} aria-pressed={aba === valor} className={`rounded-full py-1.5 text-xs font-semibold ${aba === valor ? "text-white" : ""}`} style={aba === valor ? { backgroundColor: "var(--accent)" } : { color: "var(--text-secondary)" }}>
              {rotulo}
            </button>
          ))}
        </div>

        {aba === "tema"
          ? <EscolherTema atual={temaAtual} onEscolher={(topicoId) => onAplicar({ tipo: "temaLink", topicoId })} />
          : <EscolherDefinicao inicial={textoSelecionado} atual={termoAtual} onEscolher={(termoId) => onAplicar({ tipo: "definicion", termoId })} />}

        <div className="flex justify-between gap-2 pt-1">
          {temaAtual || termoAtual
            ? <button type="button" onClick={onQuitar} className="text-xs font-semibold underline" style={{ color: "var(--text-secondary)" }}>Quitar enlace</button>
            : <span />}
          <button type="button" onClick={onFechar} className="text-xs" style={{ color: "var(--text-muted)" }}>Cancelar</button>
        </div>
      </div>
    </Modal>
  );
}

function EscolherTema({ atual, onEscolher }: { atual?: string; onEscolher: (topicoId: string) => void }) {
  const [busca, setBusca] = useState("");
  const [temas, setTemas] = useState<TemaParaEnlazar[] | null>(null);

  useEffect(() => {
    let vigente = true;
    const espera = setTimeout(() => {
      buscarTemasDoEnlace(busca)
        .then((r) => { if (vigente) setTemas(r); })
        .catch(() => toast.error("No se pudo buscar los temas."));
    }, ATRASO_DA_BUSCA_MS);
    return () => { vigente = false; clearTimeout(espera); };
  }, [busca]);

  return (
    <div className="flex flex-col gap-2">
      <input autoFocus value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar tema…" className={CAMPO} style={ESTILO_CAMPO} />
      <ul className="flex max-h-56 flex-col gap-1 overflow-y-auto">
        {temas?.map((tema) => (
          <li key={tema.id}>
            <button type="button" onClick={() => onEscolher(tema.id)} className="w-full rounded-lg border px-3 py-2 text-left" style={{ borderColor: tema.id === atual ? "var(--accent)" : "var(--border)" }}>
              <span className="block text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{tema.titulo}</span>
              <span className="block text-xs" style={{ color: "var(--text-muted)" }}>{tema.contexto}{tema.publicado ? "" : " · borrador (el alumno todavía no lo ve)"}</span>
            </button>
          </li>
        ))}
        {temas?.length === 0 && <li className="text-xs" style={{ color: "var(--text-muted)" }}>Ningún tema con ese nombre.</li>}
      </ul>
    </div>
  );
}
