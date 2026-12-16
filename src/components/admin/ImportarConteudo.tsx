"use client";

import { useState, useTransition, type CSSProperties } from "react";
import { Check, Copy } from "lucide-react";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { importarConteudo, revisarImportacao, type ParteImportavel, type PreviaImportacao } from "@/lib/actions/content-importacao";
import { montarPrompt } from "@/lib/importacao/prompt";
import { toggleInSet } from "@/lib/utils";

const CAMPO = "w-full px-3 py-2 rounded-lg text-sm outline-none resize-y";
const ESTILO_CAMPO: CSSProperties = { backgroundColor: "var(--bg-base)", border: "1px solid var(--border)", color: "var(--text-primary)" };
const ROTULO = "text-xs font-medium block mb-1";

export function ImportarConteudo({ topicoId, titulo, materia }: { topicoId: string; titulo: string; materia: string }) {
  const [textoBase, setTextoBase] = useState("");
  const [resposta, setResposta] = useState("");
  const [copiado, setCopiado] = useState(false);
  const [previa, setPrevia] = useState<PreviaImportacao | null>(null);
  const [partes, setPartes] = useState<Set<ParteImportavel>>(new Set());
  const [termos, setTermos] = useState<Set<string>>(new Set());
  const [erro, setErro] = useState<string | null>(null);
  const [ocupado, iniciar] = useTransition();

  async function copiar() {
    try {
      await navigator.clipboard.writeText(montarPrompt({ titulo, materia }, textoBase));
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      setErro("El navegador no permitió copiar el prompt.");
    }
  }

  function revisar() {
    setErro(null);
    iniciar(async () => {
      const r = await revisarImportacao(topicoId, resposta);
      if (!r.ok) {
        setPrevia(null);
        setErro(r.erro);
        return;
      }
      setPrevia(r.previa);
      // O que já tem conteúdo vem desmarcado, para nada ser substituído sem querer
      setPartes(new Set(r.previa.partes.filter((p) => !p.jaTem).map((p) => p.id)));
      setTermos(new Set(r.previa.termos.filter((t) => t.sugerido).map((t) => t.termo)));
    });
  }

  function importar() {
    setErro(null);
    iniciar(async () => {
      const escolha = { info: partes.has("info"), video: partes.has("video"), artigo: partes.has("artigo"), tabelas: partes.has("tabelas"), quiz: partes.has("quiz") };
      const r = await importarConteudo(topicoId, resposta, escolha, [...termos]);
      // Recarrega: os editores do painel só leem o conteúdo quando são montados
      if (r.ok) window.location.reload();
      else setErro(r.erro);
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <label htmlFor="imp-base" className={ROTULO} style={{ color: "var(--text-muted)" }}>1. Texto base (transcripción o material)</label>
        <textarea id="imp-base" rows={4} value={textoBase} onChange={(e) => setTextoBase(e.target.value)} className={CAMPO} style={ESTILO_CAMPO} />
        <LoadingButton variant="secondary" onClick={copiar} disabled={!textoBase.trim()} className="mt-2 w-auto px-4 py-2">
          {copiado ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copiado ? "Prompt copiado" : "Copiar prompt"}
        </LoadingButton>
      </div>

      <div>
        <label htmlFor="imp-resposta" className={ROTULO} style={{ color: "var(--text-muted)" }}>2. Pega el prompt en una IA y trae aquí la respuesta</label>
        <textarea id="imp-resposta" rows={6} value={resposta} className={CAMPO} style={ESTILO_CAMPO}
          onChange={(e) => { setResposta(e.target.value); setPrevia(null); }} />
        <LoadingButton variant="secondary" onClick={revisar} loading={ocupado && !previa} disabled={!resposta.trim()} className="mt-2 w-auto px-4 py-2">
          Revisar
        </LoadingButton>
      </div>

      {previa && (
        <div className="flex flex-col gap-3 pt-4" style={{ borderTop: "1px solid var(--border)" }}>
          <p className={ROTULO} style={{ color: "var(--text-muted)" }}>3. Elige qué importar</p>
          {previa.avisos.length > 0 && (
            <ul className="text-xs list-disc pl-4" style={{ color: "var(--error)" }}>
              {previa.avisos.map((a) => <li key={a}>{a} Queda fuera.</li>)}
            </ul>
          )}
          {previa.publicado && (
            <p className="text-xs" style={{ color: "var(--error)" }}>Este tema está publicado: lo que importes lo verán los alumnos enseguida.</p>
          )}
          {previa.partes.map((p) => (
            <label key={p.id} className="flex items-start gap-2 cursor-pointer">
              <input type="checkbox" checked={partes.has(p.id)} onChange={() => setPartes((s) => toggleInSet(s, p.id))} className="w-4 h-4 mt-0.5 accent-[var(--accent)]" />
              <span className="text-sm min-w-0" style={{ color: "var(--text-primary)" }}>
                {p.rotulo}
                <span className="block text-xs" style={{ color: "var(--text-muted)" }}>{p.detalhe}</span>
                {p.jaTem && (
                  <span className="block text-xs" style={{ color: "var(--error)" }}>
                    {p.id === "quiz" ? "El tema ya tiene cuestionario: el nuevo lo reemplaza y el anterior queda en la biblioteca." : "Ya tiene contenido: marcar para reemplazarlo."}
                  </span>
                )}
              </span>
            </label>
          ))}

          {previa.termos.length > 0 && partes.has("artigo") && (
            <div>
              <p className={ROTULO} style={{ color: "var(--text-muted)" }}>Glosario: términos que se marcan en el artículo</p>
              <div className="flex flex-col gap-1.5 max-h-64 overflow-y-auto">
                {previa.termos.map((t) => (
                  <label key={t.termo} className="flex items-start gap-2 cursor-pointer">
                    <input type="checkbox" checked={termos.has(t.termo)} onChange={() => setTermos((s) => toggleInSet(s, t.termo))} className="w-4 h-4 mt-0.5 accent-[var(--accent)]" />
                    <span className="text-xs min-w-0" style={{ color: "var(--text-secondary)" }}>
                      <strong style={{ color: "var(--text-primary)" }}>{t.termo}</strong> {t.jaExiste ? "(ya existe)" : "(nuevo)"}: {t.definicao}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <LoadingButton onClick={importar} loading={ocupado} loadingText="Importando..." disabled={partes.size === 0} className="w-auto self-start px-5 py-2">
            Importar
          </LoadingButton>
        </div>
      )}

      {erro && <p role="alert" className="text-xs" style={{ color: "var(--error)" }}>{erro}</p>}
    </div>
  );
}
