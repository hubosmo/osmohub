"use client";

import { useState } from "react";
import { DIAS_SEMANA, type DadosEvento } from "@/lib/calendario";
import { nomeDoNivel } from "@/lib/brand";
import type { CursoComUps } from "@/lib/db/calendario";

const chip = (ligado: boolean) => ({
  borderColor: ligado ? "var(--accent)" : "var(--border)",
  backgroundColor: ligado ? "var(--accent)" : "transparent",
  color: ligado ? "white" : "var(--text-secondary)",
});
const CHIP = "cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors";
const alternar = <T,>(lista: T[], item: T) => (lista.includes(item) ? lista.filter((x) => x !== item) : [...lista, item]);

// O que entra na prova e em que dias o aluno estuda: é com isso que o plano é montado
export function SelectorDeUps({ cursos, upIds, diasSemana, enfasis, onChange }: { cursos: CursoComUps[]; upIds: string[]; diasSemana: number[]; enfasis: string[]; onChange: (parte: Partial<DadosEvento>) => void }) {
  const [elegirAreas, setElegirAreas] = useState(enfasis.length > 0);
  const [cursoId, setCursoId] = useState(cursos.find((c) => c.ups.some((u) => upIds.includes(u.id)))?.id ?? cursos[0]?.id ?? "");
  const curso = cursos.find((c) => c.id === cursoId);
  const ups = nomeDoNivel("disciplina", { plural: true, minusculo: true });
  if (!curso) return null;
  // Cada área uma vez, mesmo repetida em várias UPs
  const areas = [...new Set(cursos.flatMap((c) => c.ups).filter((u) => upIds.includes(u.id)).flatMap((u) => u.areas))];

  return (
    <>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>¿Qué {ups} entran? (para armar tu plan)</legend>
        {cursos.length > 1 && (
          <select aria-label={nomeDoNivel("curso")} value={cursoId} onChange={(e) => setCursoId(e.target.value)} className="rounded-full border px-4 py-2 text-sm" style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-elevated)", color: "var(--text-primary)" }}>
            {cursos.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        )}
        <div className="flex flex-wrap gap-1.5">
          {curso.ups.map((u) => (
            <button key={u.id} type="button" aria-pressed={upIds.includes(u.id)} onClick={() => onChange({ upIds: alternar(upIds, u.id) })} className={CHIP} style={chip(upIds.includes(u.id))}>{u.nome}</button>
          ))}
        </div>
      </fieldset>
      {upIds.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>¿Qué días estudias?</legend>
          <div className="flex flex-wrap gap-1.5">
            {[1, 2, 3, 4, 5, 6, 0].map((d) => (
              <button key={d} type="button" aria-pressed={diasSemana.includes(d)} onClick={() => onChange({ diasSemana: alternar(diasSemana, d) })} className={CHIP} style={chip(diasSemana.includes(d))}>{DIAS_SEMANA[d]}</button>
            ))}
          </div>
        </fieldset>
      )}
      {areas.length > 1 && (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>¿Cómo repartimos los temas?</legend>
          {[false, true].map((valor) => (
            <label key={String(valor)} className="flex cursor-pointer items-center gap-2 text-sm" style={{ color: "var(--text-primary)" }}>
              <input type="radio" name="enfasis" checked={elegirAreas === valor} onChange={() => { setElegirAreas(valor); if (!valor) onChange({ enfasis: [] }); }} className="accent-[var(--accent)]" />
              {valor ? "Dar énfasis a algunas áreas" : "Todos los temas por igual"}
            </label>
          ))}
          {elegirAreas && (
            <>
              <div className="flex flex-wrap gap-1.5">
                {areas.map((a) => (
                  <button key={a} type="button" aria-pressed={enfasis.includes(a)} onClick={() => onChange({ enfasis: alternar(enfasis, a) })} className={CHIP} style={chip(enfasis.includes(a))}>{a}</button>
                ))}
              </div>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>Las estudias primero y las repasas antes de la fecha.</p>
            </>
          )}
        </fieldset>
      )}
    </>
  );
}
