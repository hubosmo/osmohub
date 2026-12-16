"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { buscarTermosDoGlossario, salvarTermo } from "@/lib/actions/content-glossario";
import type { TermoDoGlossario } from "@/lib/db/glossario";
import { chaveDoTermo } from "@/lib/glossario-chave";

export const CAMPO = "w-full rounded-lg px-3 py-2 text-sm outline-none border border-[var(--border)]";
export const ESTILO_CAMPO = { backgroundColor: "var(--bg-base)", color: "var(--text-primary)" };

// Aba «Ver definición». O que será salvo sai do nome digitado: se é um termo do glossário (mesmo sem acento ou
// no plural), usa aquele; se não, cria um novo. Renomear um termo existente só com a caixa marcada
export function EscolherDefinicao({ inicial, atual, onEscolher }: { inicial: string; atual?: string; onEscolher: (termoId: string) => void }) {
  const [termo, setTermo] = useState(inicial);
  // null: a definição mostrada é a do glossário; texto: o que a pessoa escreveu
  const [rascunho, setRascunho] = useState<string | null>(null);
  const [escolhido, setEscolhido] = useState<TermoDoGlossario | null>(null);
  const [sugestoes, setSugestoes] = useState<TermoDoGlossario[]>([]);
  const [renomear, setRenomear] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const pedido = useRef(0);

  // Só a resposta da última busca vale
  const buscar = useCallback((valor: string, idAtual?: string) => {
    const meu = ++pedido.current;
    buscarTermosDoGlossario(valor, idAtual)
      .then((r) => {
        if (meu !== pedido.current) return;
        setSugestoes(r);
        const marcado = idAtual ? r.find((t) => t.id === idAtual) : undefined;
        if (marcado) { setEscolhido(marcado); setTermo(marcado.termo); }
      })
      .catch(() => toast.error("No se pudo buscar en el glosario."));
  }, []);

  useEffect(() => { buscar(inicial, atual); }, [buscar, inicial, atual]);

  const chave = chaveDoTermo(termo);
  const existente = [...(escolhido ? [escolhido] : []), ...sugestoes].find((t) => chaveDoTermo(t.termo) === chave);
  const podeRenomear = escolhido !== null && termo.trim() !== escolhido.termo && (!existente || existente.id === escolhido.id);
  const renomeando = podeRenomear && renomear;
  const alvo = renomeando ? escolhido : existente;
  const definicao = rascunho ?? alvo?.definicao ?? "";

  function escolher(t: TermoDoGlossario) {
    setEscolhido(t);
    setTermo(t.termo);
    setRascunho(null);
    setRenomear(false);
  }

  async function guardar() {
    setSalvando(true);
    try {
      const r = await salvarTermo({ id: alvo?.id, termo: renomeando ? termo : (alvo?.termo ?? termo), definicao });
      if (r.ok) onEscolher(r.id);
      else toast.error(r.erro);
    } catch (e) {
      console.error("[EscolherDefinicao] salvarTermo", e);
      toast.error("No se pudo guardar el término.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <input value={termo} onChange={(e) => { setTermo(e.target.value); buscar(e.target.value); }} aria-label="Término" placeholder="Término" className={CAMPO} style={ESTILO_CAMPO} />
      {sugestoes.length > 0 && (
        <div className="flex flex-wrap items-center gap-1">
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>Del glosario:</span>
          {sugestoes.map((s) => (
            <button key={s.id} type="button" onClick={() => escolher(s)} className="rounded-full border px-2.5 py-0.5 text-xs" style={{ borderColor: s.id === alvo?.id ? "var(--accent)" : "var(--border)", color: "var(--text-secondary)" }}>
              {s.termo}
            </button>
          ))}
        </div>
      )}
      <textarea value={definicao} onChange={(e) => setRascunho(e.target.value)} aria-label="Definición" placeholder="Definición" rows={4} className={CAMPO} style={ESTILO_CAMPO} />
      {podeRenomear && (
        <label className="flex items-center gap-2 text-xs" style={{ color: "var(--text-secondary)" }}>
          <input type="checkbox" checked={renomear} onChange={(e) => setRenomear(e.target.checked)} />
          Cambiar el nombre de «{escolhido.termo}» en todos los artículos
        </label>
      )}
      <p className="text-xs" style={{ color: "var(--text-muted)" }}>
        {alvo ? `Ya está en el glosario como «${alvo.termo}». Cambiar el texto actualiza todos los artículos que lo usan.` : "Término nuevo: se agregará al glosario."}
      </p>
      <LoadingButton type="button" loading={salvando} onClick={guardar} className="self-end rounded-lg px-3 py-1.5 text-xs font-medium text-white" style={{ backgroundColor: "var(--accent)" }}>
        Guardar y enlazar
      </LoadingButton>
    </div>
  );
}
