"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Modal } from "@/components/ui/Modal";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { buscarTemasDoEnlace, buscarTermosDoGlossario, salvarTermo } from "@/lib/actions/content-glossario";
import type { TemaParaEnlazar, TermoDoGlossario } from "@/lib/db/glossario";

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

const CAMPO = "w-full rounded-lg px-3 py-2 text-sm outline-none border border-[var(--border)]";
const ESTILO_CAMPO = { backgroundColor: "var(--bg-base)", color: "var(--text-primary)" };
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

function EscolherDefinicao({ inicial, atual, onEscolher }: { inicial: string; atual?: string; onEscolher: (termoId: string) => void }) {
  const [termo, setTermo] = useState(inicial);
  const [definicao, setDefinicao] = useState("");
  const [id, setId] = useState<string | undefined>(atual);
  const [sugestoes, setSugestoes] = useState<TermoDoGlossario[]>([]);
  const [salvando, setSalvando] = useState(false);

  // Ao abrir: o termo já marcado (ou um do glossário com o mesmo nome) chega preenchido
  useEffect(() => {
    let vigente = true;
    buscarTermosDoGlossario(inicial, atual)
      .then((r) => {
        if (!vigente) return;
        setSugestoes(r);
        const achado = r.find((t) => t.id === atual) ?? r.find((t) => t.termo.toLowerCase() === inicial.toLowerCase());
        if (achado) { setId(achado.id); setTermo(achado.termo); setDefinicao(achado.definicao); }
      })
      .catch(() => toast.error("No se pudo abrir el glosario."));
    return () => { vigente = false; };
  }, [inicial, atual]);

  function buscar(valor: string) {
    setTermo(valor);
    buscarTermosDoGlossario(valor).then(setSugestoes).catch(() => toast.error("No se pudo buscar en el glosario."));
  }

  async function guardar() {
    setSalvando(true);
    try {
      const r = await salvarTermo({ id, termo, definicao });
      if (r.ok) onEscolher(r.id);
      else toast.error(r.erro);
    } catch (e) {
      console.error("[EnlaceModal] salvarTermo", e);
      toast.error("No se pudo guardar el término.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <input value={termo} onChange={(e) => buscar(e.target.value)} placeholder="Término" className={CAMPO} style={ESTILO_CAMPO} />
      {sugestoes.length > 0 && (
        <div className="flex flex-wrap items-center gap-1">
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>Del glosario:</span>
          {sugestoes.map((s) => (
            <button key={s.id} type="button" onClick={() => { setId(s.id); setTermo(s.termo); setDefinicao(s.definicao); }} className="rounded-full border px-2.5 py-0.5 text-xs" style={{ borderColor: s.id === id ? "var(--accent)" : "var(--border)", color: "var(--text-secondary)" }}>
              {s.termo}
            </button>
          ))}
        </div>
      )}
      <textarea value={definicao} onChange={(e) => setDefinicao(e.target.value)} placeholder="Definición" rows={4} className={CAMPO} style={ESTILO_CAMPO} />
      {id && <p className="text-xs" style={{ color: "var(--text-muted)" }}>Cambiar el texto actualiza todos los artículos que usan este término.</p>}
      <LoadingButton type="button" loading={salvando} onClick={guardar} className="self-end rounded-lg px-3 py-1.5 text-xs font-medium text-white" style={{ backgroundColor: "var(--accent)" }}>
        Guardar y enlazar
      </LoadingButton>
    </div>
  );
}
