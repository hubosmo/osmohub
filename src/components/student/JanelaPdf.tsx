"use client";

import { useState } from "react";
import { AlertTriangle, X } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/ui/Modal";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { obterDadosPdfTemasAction } from "@/lib/actions/pdf";
import { AVISO_TEMAS_PDF, MAXIMO_TEMAS_PDF, type ArvorePdf, type OpcoesPdf } from "@/lib/pdf/tipos";
import type { EtapaDoPdf } from "@/lib/pdf/montar";
import { ArvoreDeTemas } from "./ArvoreDeTemas";

const TEXTO_DA_ETAPA: Record<EtapaDoPdf | "contenido", string> = {
  contenido: "Cargando el contenido…",
  fundos: "Preparando las imágenes…",
  indice: "Calculando el índice…",
  documento: "Armando el documento…",
};

// Onde está o tema atual na árvore: dá os atalhos «da matéria» e «da UP» e quais níveis abrem ao começar
function acharContexto(arvore: ArvorePdf | null, topicoId: string) {
  for (const c of arvore ?? []) for (const d of c.disciplinas) for (const a of d.areas) {
    if (a.topicos.some((t) => t.id === topicoId)) {
      return {
        area: a,
        disciplina: d,
        idsArea: a.topicos.map((t) => t.id),
        idsDisciplina: d.areas.flatMap((x) => x.topicos.map((t) => t.id)),
        abertos: [c.id, d.id, a.id],
      };
    }
  }
  return null;
}

type Props = {
  aberta: boolean;
  onFechar: () => void;
  arvore: ArvorePdf | null;
  // Tema aberto na página: já vem marcado e dá os atalhos «da matéria» e «da UP»
  topicoAtualId: string;
};

// Janela para montar o PDF: o aluno marca temas, matérias ou UPs inteiras, escolhe o que incluir e baixa o arquivo.
export function JanelaPdf({ aberta, onFechar, arvore, topicoAtualId }: Props) {
  const [marcados, setMarcados] = useState<Set<string>>(new Set([topicoAtualId]));
  const [opcoes, setOpcoes] = useState<OpcoesPdf>({ objetivo: true, artigo: true, tabelas: true, glossario: false });
  const [etapa, setEtapa] = useState<EtapaDoPdf | "contenido" | null>(null);
  const gerando = etapa !== null;

  const contexto = acharContexto(arvore, topicoAtualId);

  const total = marcados.size;
  const algumaOpcao = opcoes.objetivo || opcoes.artigo || opcoes.tabelas;

  function alternar(ids: string[]) {
    setMarcados((anterior) => {
      const novo = new Set(anterior);
      const todosMarcados = ids.every((i) => novo.has(i));
      for (const i of ids) { if (todosMarcados) novo.delete(i); else novo.add(i); }
      return novo;
    });
  }
  const escolher = (ids: string[]) => setMarcados(new Set(ids));

  async function gerar() {
    if (gerando || total === 0 || total > MAXIMO_TEMAS_PDF || !algumaOpcao) return;
    setEtapa("contenido");
    try {
      const dados = await obterDadosPdfTemasAction([...marcados]);
      if (!dados || dados.temas.length === 0) throw new Error("sin datos");
      const { temas, aluno } = dados;
      const [{ montarPdf }, { nomeDoArquivo }] = await Promise.all([import("@/lib/pdf/montar"), import("@/lib/pdf/portada")]);
      const blob = await montarPdf(temas, opcoes, aluno, setEtapa);

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = nomeDoArquivo(temas);
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      onFechar();
    } catch {
      toast.error("No pudimos generar el PDF. Inténtalo de nuevo.");
    } finally {
      setEtapa(null);
    }
  }

  const opcao = (chave: keyof OpcoesPdf, rotulo: string, bloqueada = false) => (
    <label className={`flex items-center gap-2 text-sm ${bloqueada ? "opacity-50" : "cursor-pointer"}`} style={{ color: "var(--text-secondary)" }}>
      <input type="checkbox" checked={opcoes[chave] && !bloqueada} disabled={gerando || bloqueada} onChange={(e) => setOpcoes((o) => ({ ...o, [chave]: e.target.checked }))} className="h-4 w-4 cursor-pointer" style={{ accentColor: "var(--accent)" }} />
      {rotulo}
    </label>
  );

  const atalho = (rotulo: string, ids: string[]) => (
    <button type="button" disabled={gerando} onClick={() => escolher(ids)} className="cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors enabled:hover:bg-[var(--bg-elevated)] disabled:opacity-60" style={{ borderColor: "var(--border)", color: "var(--text-secondary)" }}>
      {rotulo}
    </button>
  );

  return (
    <Modal open={aberta} onClose={() => { if (!gerando) onFechar(); }} label="Descargar en PDF" maxWidth="max-w-xl" panelClassName="flex max-h-[88vh] flex-col overflow-hidden">
      <div className="flex items-start justify-between gap-3 px-6 pt-6">
        <div>
          <h2 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>Descargar en PDF</h2>
          <p className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>Elige un tema, varios, una materia o una unidad completa para armar tu propio material de estudio.</p>
        </div>
        <button type="button" onClick={onFechar} disabled={gerando} aria-label="Cerrar" className="cursor-pointer disabled:opacity-40" style={{ color: "var(--text-muted)" }}>
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {contexto && (
        <div className="flex flex-wrap gap-2 px-6 pt-4">
          {atalho("Solo este tema", [topicoAtualId])}
          {atalho(`${contexto.area.nome} completa`, contexto.idsArea)}
          {atalho(`${contexto.disciplina.nome} completa`, contexto.idsDisciplina)}
          {total > 0 && atalho("Limpiar", [])}
        </div>
      )}

      <div className="rolagem-sistema mt-4 min-h-0 flex-1 overflow-y-auto px-4">
        {arvore ? (
          <ArvoreDeTemas arvore={arvore} marcados={marcados} alternar={alternar} abertosAoComecar={contexto?.abertos ?? []} />
        ) : (
          <p className="px-2 py-8 text-center text-sm" style={{ color: "var(--text-muted)" }}>Cargando los temas…</p>
        )}
      </div>

      <div className="flex flex-col gap-3 border-t px-6 py-4" style={{ borderColor: "var(--border)" }}>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--text-muted)" }}>Incluir</span>
          {opcao("objetivo", "Objetivos")}
          {opcao("artigo", "Artículo")}
          {opcao("tabelas", "Tablas")}
          {opcao("glossario", "Glosario", !opcoes.artigo)}
        </div>

        {total > AVISO_TEMAS_PDF && (
          <p className="flex items-start gap-2 text-xs" style={{ color: "var(--warning, var(--text-secondary))" }}>
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {total > MAXIMO_TEMAS_PDF
              ? `Elige como máximo ${MAXIMO_TEMAS_PDF} temas por PDF.`
              : "Son muchos temas: el PDF puede tardar varios minutos en armarse y el archivo pesar bastante. Mantén esta ventana abierta."}
          </p>
        )}

        <LoadingButton
          onClick={gerar}
          loading={gerando}
          loadingText={etapa ? TEXTO_DA_ETAPA[etapa] : undefined}
          disabled={total === 0 || total > MAXIMO_TEMAS_PDF || !algumaOpcao || !arvore}
        >
          {total === 0 ? "Elige al menos un tema" : algumaOpcao ? `Generar PDF · ${total} ${total === 1 ? "tema" : "temas"}` : "Elige qué incluir"}
        </LoadingButton>
      </div>
    </Modal>
  );
}
