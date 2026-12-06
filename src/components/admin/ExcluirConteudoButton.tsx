"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/ui/Modal";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { nomeDoNivel } from "@/lib/brand";
import { excluirConteudoAction, resumoExclusaoAction } from "@/lib/actions/content-exclusao";
import type { NivelConteudo, ResumoExclusao } from "@/lib/db/exclusao-conteudo";

// Botão "Eliminar" dos painéis do admin. Abre um modal que mostra tudo o que vai junto (níveis abaixo, vídeos,
// artigos, progresso dos alunos). Com conteúdo dentro, só libera depois de digitar o nome do item.
export function ExcluirConteudoButton({ nivel, id }: { nivel: NivelConteudo; id: string }) {
  const router = useRouter();
  const [aberto, setAberto] = useState(false);
  const [resumo, setResumo] = useState<ResumoExclusao | null>(null);
  const [digitado, setDigitado] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, startCarregar] = useTransition();
  const [excluindo, startExcluir] = useTransition();

  function abrir() {
    setAberto(true);
    setResumo(null);
    setDigitado("");
    setErro(null);
    startCarregar(async () => {
      const r = await resumoExclusaoAction(nivel, id);
      if (r) setResumo(r);
      else setErro("Este elemento ya no existe.");
    });
  }

  function fechar() {
    if (!excluindo) setAberto(false);
  }

  function confirmar() {
    if (!resumo) return;
    startExcluir(async () => {
      const r = await excluirConteudoAction(nivel, id, digitado);
      if (!r.ok) {
        setErro(r.erro);
        return;
      }
      setAberto(false);
      toast.success(`«${resumo.nome}» eliminado`);
      router.replace(r.destino);
      router.refresh();
    });
  }

  // "3 áreas", "12 videos"... só o que existe
  const itens: string[] = [];
  if (resumo) {
    if (resumo.disciplinas) itens.push(`${resumo.disciplinas} ${nomeDoNivel("disciplina", { quantidade: resumo.disciplinas, minusculo: true })}`);
    if (resumo.areas) itens.push(`${resumo.areas} ${nomeDoNivel("area", { quantidade: resumo.areas, minusculo: true })}`);
    if (resumo.topicos) itens.push(`${resumo.topicos} ${nomeDoNivel("topico", { quantidade: resumo.topicos, minusculo: true })}`);
    if (resumo.videos) itens.push(`${resumo.videos} ${resumo.videos === 1 ? "video" : "videos"}`);
    if (resumo.artigos) itens.push(`${resumo.artigos} ${resumo.artigos === 1 ? "artículo" : "artículos"}`);
    if (resumo.imagens) itens.push(`${resumo.imagens} ${resumo.imagens === 1 ? "imagen del atlas" : "imágenes del atlas"}`);
    if (resumo.tabelas) itens.push(`${resumo.tabelas} ${resumo.tabelas === 1 ? "tabla" : "tablas"}`);
    if (resumo.alunosComProgresso) {
      itens.push(`el progreso de ${resumo.alunosComProgresso} ${resumo.alunosComProgresso === 1 ? "alumno" : "alumnos"}`);
    }
  }
  const nomeConfere = !!resumo && (resumo.vazio || digitado.trim() === resumo.nome.trim());

  return (
    <>
      <button
        type="button"
        onClick={abrir}
        className="px-4 py-2 rounded-lg text-xs font-medium cursor-pointer"
        style={{ backgroundColor: "var(--bg-elevated)", color: "var(--error)", border: "1px solid var(--error)" }}
      >
        Eliminar
      </button>

      <Modal open={aberto} onClose={fechar} label={`Eliminar ${nomeDoNivel(nivel, { minusculo: true })}`} maxWidth="max-w-md" panelClassName="p-6 flex flex-col gap-4">
        <div className="flex items-start gap-3">
          <div
            className="h-10 w-10 shrink-0 rounded-full flex items-center justify-center"
            style={{ backgroundColor: "color-mix(in srgb, var(--error) 12%, transparent)" }}
          >
            <AlertTriangle className="h-5 w-5" style={{ color: "var(--error)" }} />
          </div>
          <div className="flex flex-col gap-1 min-w-0">
            <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
              ¿Eliminar {nomeDoNivel(nivel, { minusculo: true })}
              {resumo ? <> «{resumo.nome}»</> : null}?
            </p>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              Esta acción no se puede deshacer.
            </p>
          </div>
        </div>

        {carregando && (
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>Revisando el contenido…</p>
        )}

        {resumo && !resumo.vazio && (
          <>
            <div
              className="rounded-lg p-3 text-xs flex flex-col gap-1"
              style={{ backgroundColor: "color-mix(in srgb, var(--error) 8%, transparent)", border: "1px solid color-mix(in srgb, var(--error) 30%, transparent)", color: "var(--text-secondary)" }}
            >
              <p className="font-semibold" style={{ color: "var(--error)" }}>También se eliminarán:</p>
              <ul className="list-disc pl-4">
                {itens.map((i) => <li key={i}>{i}</li>)}
              </ul>
            </div>
            <label className="flex flex-col gap-1.5 text-xs" style={{ color: "var(--text-secondary)" }} htmlFor="excluir-confirmar-nome">
              <span>
                Para confirmar, escribe <strong style={{ color: "var(--text-primary)" }}>{resumo.nome}</strong>
              </span>
              <input
                id="excluir-confirmar-nome"
                type="text"
                value={digitado}
                onChange={(e) => { setDigitado(e.target.value); setErro(null); }}
                autoComplete="off"
                autoFocus
                disabled={excluindo}
                className="rounded-lg px-3 py-2 text-sm outline-none"
                style={{ backgroundColor: "var(--bg-elevated)", border: "1px solid var(--border)", color: "var(--text-primary)" }}
              />
            </label>
          </>
        )}

        {erro && <p className="text-xs" style={{ color: "var(--error)" }}>{erro}</p>}

        <div className="flex gap-2">
          <LoadingButton variant="secondary" onClick={fechar} disabled={excluindo} className="flex-1 py-2.5">
            Cancelar
          </LoadingButton>
          <LoadingButton
            onClick={confirmar}
            disabled={!nomeConfere || carregando}
            loading={excluindo}
            loadingText="Eliminando…"
            className="flex-1 py-2.5 bg-[var(--error)]"
          >
            Eliminar
          </LoadingButton>
        </div>
      </Modal>
    </>
  );
}
