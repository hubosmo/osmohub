"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { BookMarked, ChevronLeft, ChevronRight, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/ui/Modal";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { excluirTermo, guardarTermoDoGlossario } from "@/lib/actions/content-glossario";
import type { TermoComUso } from "@/lib/db/glossario";
import { chaveDoTermo, termoCombina } from "@/lib/glossario-chave";

const CAMPO = "w-full rounded-lg border border-[var(--border)] px-3 py-2 text-sm outline-none";
const ESTILO_CAMPO = { backgroundColor: "var(--bg-base)", color: "var(--text-primary)" };
const CARTAO = { border: "1px solid var(--border)", backgroundColor: "var(--bg-surface)" };

const POR_PAGINA = 20;
const BOTAO_PAGINA = "inline-flex cursor-pointer items-center gap-1 rounded-lg px-3 py-1.5 disabled:cursor-default disabled:opacity-40";

const usoEm = (artigos: string[]) => (artigos.length === 0 ? "Sin usar en artículos" : artigos.length === 1 ? "En 1 artículo" : `En ${artigos.length} artículos`);

export function GlosarioAdmin({ termos }: { termos: TermoComUso[] }) {
  const [busca, setBusca] = useState("");
  // "novo": formulário vazio; um termo: edição; null: fechado
  const [editando, setEditando] = useState<TermoComUso | "novo" | null>(null);
  const [excluindo, setExcluindo] = useState<TermoComUso | null>(null);
  const [pendente, iniciar] = useTransition();
  const [pagina, setPagina] = useState(1);
  const topo = useRef<HTMLDivElement>(null);

  const chave = chaveDoTermo(busca);
  const visiveis = termos.filter((t) => termoCombina(t.termo, busca) || chaveDoTermo(t.definicao).includes(chave));
  const paginas = Math.max(1, Math.ceil(visiveis.length / POR_PAGINA));
  // Excluir o último termo da última página não pode deixar a lista numa página que não existe mais
  const atual = Math.min(pagina, paginas);
  const inicio = (atual - 1) * POR_PAGINA;
  const daPagina = visiveis.slice(inicio, inicio + POR_PAGINA);

  function irPara(nova: number) {
    setPagina(nova);
    topo.current?.scrollIntoView({ block: "start" });
  }

  function excluir() {
    if (!excluindo) return;
    iniciar(async () => {
      const r = await excluirTermo(excluindo.id);
      if (r.ok) {
        toast.success("Término eliminado.");
        setExcluindo(null);
      } else toast.error(r.erro);
    });
  }

  return (
    <>
      <div ref={topo} className="mb-4 flex scroll-mt-4 flex-wrap items-center gap-3">
        <label className="relative min-w-52 flex-1">
          <Search aria-hidden="true" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: "var(--text-muted)" }} />
          <input value={busca} onChange={(e) => { setBusca(e.target.value); setPagina(1); }} aria-label="Buscar en el glosario" placeholder="Buscar término o definición…" className={`${CAMPO} pl-9`} style={ESTILO_CAMPO} />
        </label>
        <button type="button" onClick={() => setEditando("novo")} className="btn-capa inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-white" style={{ backgroundColor: "var(--accent)" }}>
          <Plus className="h-4 w-4" /> Nuevo término
        </button>
      </div>

      <p className="mb-2 text-xs" style={{ color: "var(--text-muted)" }}>{visiveis.length > POR_PAGINA ? `${inicio + 1}–${inicio + daPagina.length} de ${visiveis.length}` : visiveis.length}{busca ? ` de ${termos.length}` : ""} términos</p>

      {visiveis.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl p-12 text-center" style={{ ...CARTAO, borderStyle: "dashed" }}>
          <BookMarked className="h-10 w-10" style={{ color: "var(--text-muted)", opacity: 0.4 }} />
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>{termos.length === 0 ? "El glosario está vacío." : "Ningún término coincide con la búsqueda."}</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {daPagina.map((t) => (
            <li key={t.id} className="flex items-start gap-3 rounded-xl px-4 py-3" style={CARTAO}>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{t.termo}</p>
                <p className="text-sm" style={{ color: "var(--text-secondary)" }}>{t.definicao}</p>
                <p className="mt-1 text-xs" style={{ color: "var(--text-muted)" }} title={t.artigos.join(", ")}>{usoEm(t.artigos)}</p>
              </div>
              <button type="button" onClick={() => setEditando(t)} aria-label={`Editar: ${t.termo}`} className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg" style={{ color: "var(--text-secondary)" }}>
                <Pencil className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => setExcluindo(t)} aria-label={`Eliminar: ${t.termo}`} className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg" style={{ color: "var(--error)" }}>
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {paginas > 1 && (
        <nav aria-label="Páginas del glosario" className="mt-4 flex items-center justify-center gap-3 text-sm">
          <button type="button" onClick={() => irPara(atual - 1)} disabled={atual === 1} className={BOTAO_PAGINA} style={{ ...CARTAO, color: "var(--text-primary)" }}>
            <ChevronLeft className="h-4 w-4" /> Anterior
          </button>
          <span aria-live="polite" style={{ color: "var(--text-muted)" }}>Página {atual} de {paginas}</span>
          <button type="button" onClick={() => irPara(atual + 1)} disabled={atual === paginas} className={BOTAO_PAGINA} style={{ ...CARTAO, color: "var(--text-primary)" }}>
            Siguiente <ChevronRight className="h-4 w-4" />
          </button>
        </nav>
      )}

      {editando && <FormularioDoTermo atual={editando === "novo" ? undefined : editando} onFechar={() => setEditando(null)} />}

      <ConfirmModal
        open={excluindo !== null}
        message={excluindo
          ? `¿Eliminar «${excluindo.termo}»?${excluindo.artigos.length > 0 ? ` La palabra vuelve a ser texto común en: ${excluindo.artigos.join(", ")}.` : ""}`
          : ""}
        onConfirm={excluir}
        onCancel={() => setExcluindo(null)}
        isPending={pendente}
      />
    </>
  );
}

function FormularioDoTermo({ atual, onFechar }: { atual?: TermoComUso; onFechar: () => void }) {
  const [termo, setTermo] = useState(atual?.termo ?? "");
  const [definicao, setDefinicao] = useState(atual?.definicao ?? "");
  const [salvando, setSalvando] = useState(false);
  const titulo = atual ? "Editar término" : "Nuevo término";

  async function guardar(e: FormEvent) {
    e.preventDefault();
    setSalvando(true);
    try {
      const r = await guardarTermoDoGlossario({ id: atual?.id, termo, definicao });
      if (r.ok) {
        toast.success("Término guardado.");
        onFechar();
      } else toast.error(r.erro);
    } catch (erro) {
      console.error("[GlosarioAdmin] guardar", erro);
      toast.error("No se pudo guardar el término.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Modal open onClose={onFechar} label={titulo} maxWidth="max-w-lg" panelClassName="max-h-[90dvh] overflow-y-auto">
      <form onSubmit={guardar} className="flex flex-col gap-4 p-5">
        <h2 className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>{titulo}</h2>
        <label className="flex flex-col gap-1.5 text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
          Término
          <input autoFocus required maxLength={120} value={termo} onChange={(e) => setTermo(e.target.value)} className={CAMPO} style={ESTILO_CAMPO} />
        </label>
        <label className="flex flex-col gap-1.5 text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
          Definición
          <textarea required rows={5} maxLength={1000} value={definicao} onChange={(e) => setDefinicao(e.target.value)} className={CAMPO} style={ESTILO_CAMPO} />
        </label>
        <div className="flex justify-end gap-3">
          <button type="button" onClick={onFechar} className="cursor-pointer text-sm" style={{ color: "var(--text-muted)" }}>Cancelar</button>
          <LoadingButton type="submit" loading={salvando} className="w-auto px-4 py-2">Guardar</LoadingButton>
        </div>
      </form>
    </Modal>
  );
}
