"use client";

import { useState } from "react";
import { Check, ChevronRight, Minus } from "lucide-react";
import type { ArvorePdf } from "@/lib/pdf/tipos";

// Caixa de seleção com o estado «parcial» (alguns temas de dentro marcados)
function Caixa({ estado, rotulo, onClick }: { estado: "nada" | "parcial" | "tudo"; rotulo: string; onClick: () => void }) {
  const ativa = estado !== "nada";
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={estado === "parcial" ? "mixed" : estado === "tudo"}
      aria-label={rotulo}
      onClick={onClick}
      className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-md"
      style={{ border: `1.5px solid ${ativa ? "var(--accent)" : "var(--border)"}`, backgroundColor: ativa ? "var(--accent)" : "transparent" }}
    >
      {estado === "tudo" && <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} aria-hidden="true" />}
      {estado === "parcial" && <Minus className="h-3.5 w-3.5 text-white" strokeWidth={3} aria-hidden="true" />}
    </button>
  );
}

function estadoDe(ids: string[], marcados: Set<string>): "nada" | "parcial" | "tudo" {
  const n = ids.filter((i) => marcados.has(i)).length;
  return n === 0 ? "nada" : n === ids.length ? "tudo" : "parcial";
}

type Props = {
  arvore: ArvorePdf;
  marcados: Set<string>;
  // Marca ou desmarca todos os temas da lista
  alternar: (ids: string[]) => void;
  // Níveis abertos ao começar (a área e a UP do tema atual)
  abertosAoComecar: string[];
};

// UP → matéria → temas, com caixas em cada nível. Com mais de um curso, o curso também aparece.
export function ArvoreDeTemas({ arvore, marcados, alternar, abertosAoComecar }: Props) {
  const [abertos, setAbertos] = useState<Set<string>>(new Set(abertosAoComecar));
  const alternarAberto = (id: string) => setAbertos((p) => { const n = new Set(p); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const mostrarCurso = arvore.length > 1;

  const linhaDoNivel = (id: string, nome: string, ids: string[], recuo: number, forte: boolean) => (
    <div className="flex items-center gap-2 rounded-lg py-1.5 pr-2 hover:bg-[var(--bg-elevated)]" style={{ paddingLeft: recuo }}>
      <button type="button" onClick={() => alternarAberto(id)} aria-expanded={abertos.has(id)} aria-label={`${abertos.has(id) ? "Cerrar" : "Abrir"} ${nome}`} className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center" style={{ color: "var(--text-muted)" }}>
        <ChevronRight className={`h-4 w-4 transition-transform ${abertos.has(id) ? "rotate-90" : ""}`} aria-hidden="true" />
      </button>
      <Caixa estado={estadoDe(ids, marcados)} rotulo={`Seleccionar ${nome}`} onClick={() => alternar(ids)} />
      <button type="button" onClick={() => alternarAberto(id)} className={`min-w-0 flex-1 cursor-pointer truncate text-left text-sm ${forte ? "font-semibold" : "font-medium"}`} style={{ color: "var(--text-primary)" }}>
        {nome}
      </button>
      <span className="shrink-0 text-xs tabular-nums" style={{ color: "var(--text-muted)" }}>{ids.filter((i) => marcados.has(i)).length}/{ids.length}</span>
    </div>
  );

  const disciplinasDe = (c: ArvorePdf[number], base: number) =>
    c.disciplinas.map((d) => {
      const idsD = d.areas.flatMap((a) => a.topicos.map((t) => t.id));
      return (
        <div key={d.id}>
          {linhaDoNivel(d.id, d.nome, idsD, base, true)}
          {abertos.has(d.id) && d.areas.map((a) => {
            const idsA = a.topicos.map((t) => t.id);
            return (
              <div key={a.id}>
                {linhaDoNivel(a.id, a.nome, idsA, base + 24, false)}
                {abertos.has(a.id) && a.topicos.map((t) => (
                  <label key={t.id} className="flex cursor-pointer items-center gap-2 rounded-lg py-1.5 pr-2 hover:bg-[var(--bg-elevated)]" style={{ paddingLeft: base + 24 + 48 }}>
                    <Caixa estado={marcados.has(t.id) ? "tudo" : "nada"} rotulo={`Seleccionar ${t.titulo}`} onClick={() => alternar([t.id])} />
                    <span className="min-w-0 flex-1 text-sm leading-snug" style={{ color: "var(--text-secondary)" }}>{t.titulo}</span>
                  </label>
                ))}
              </div>
            );
          })}
        </div>
      );
    });

  return (
    <div className="flex flex-col gap-0.5">
      {arvore.map((c) => {
        if (!mostrarCurso) return <div key={c.id}>{disciplinasDe(c, 0)}</div>;
        const idsC = c.disciplinas.flatMap((d) => d.areas.flatMap((a) => a.topicos.map((t) => t.id)));
        return (
          <div key={c.id}>
            {linhaDoNivel(c.id, c.nome, idsC, 0, true)}
            {abertos.has(c.id) && disciplinasDe(c, 24)}
          </div>
        );
      })}
    </div>
  );
}
