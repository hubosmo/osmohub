"use client";

import { Dica } from "@/components/ui/Dica";
import { useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { AnelProgresso } from "@/components/student/AnelProgresso";
import { EsferaDaMateria } from "@/components/student/EsferaDaMateria";
import { corValida } from "@/lib/brand";
import { corLegivel } from "@/lib/cor";
import type { ProgressoUp } from "@/lib/db/meu-progresso";

// Estado de uma UP ou matéria: 0 em curso, 1 sem começar, 2 completa (o que o aluno já começou vem primeiro)
const estado = (x: { completos: number; total: number }) => (x.total > 0 && x.completos >= x.total ? 2 : x.completos > 0 ? 0 : 1);
const ROTULO_ESTADO = ["En curso", "Sin empezar", "Completa"];
const pct = (completos: number, total: number) => (total > 0 ? Math.round((completos / total) * 100) : 0);
const corDa = (cor: string | null) => {
  const escolhida = corValida(cor);
  return escolhida ? corLegivel(escolhida) : "var(--accent)";
};

// As UPs do curso em três colunas. Fechada, cada UP mostra o anel, os temas e um ponto por matéria; ao abrir, ocupa a
// linha toda com as esferas das matérias. `inicial` é a UP que já nasce aberta e `aquiVas`, a do último tema visto (leva o selo «Aquí vas»)
export function UpsDoCurso({ ups, inicial, aquiVas }: { ups: ProgressoUp[]; inicial?: string; aquiVas?: string }) {
  const [abertas, setAbertas] = useState<Set<string>>(() => new Set(inicial ? [inicial] : []));
  const alternar = (slug: string) =>
    setAbertas((atual) => {
      const novo = new Set(atual);
      if (!novo.delete(slug)) novo.add(slug);
      return novo;
    });

  const contagem = [0, 0, 0];
  for (const up of ups) contagem[estado(up)]++;
  const resumo = [
    `${ups.length} unidad${ups.length !== 1 ? "es" : ""}`,
    contagem[0] > 0 && `${contagem[0]} en curso`,
    contagem[2] > 0 && `${contagem[2]} completa${contagem[2] !== 1 ? "s" : ""}`,
    contagem[1] > 0 && `${contagem[1]} sin empezar`,
  ].filter(Boolean).join(" · ");

  return (
    <>
      <p className="mb-3 text-xs" style={{ color: "var(--text-secondary)" }}>{resumo}</p>
      <div className="grid grid-cols-1 items-start gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ups.map((up) => {
          const aberta = abertas.has(up.slug);
          const idPainel = `up-${up.slug}`;
          const materias = [...up.materias].sort((x, y) => estado(x) - estado(y));
          return (
            <div key={up.slug} className="sombra-cartao rounded-xl border border-[var(--border)]" style={VIDRO_FOSCO}>
              <button
                type="button"
                onClick={() => alternar(up.slug)}
                aria-expanded={aberta}
                aria-controls={idPainel}
                data-som="cartao"
                className="flex w-full flex-col gap-3 rounded-xl p-3.5 text-left transition-colors hover:bg-[var(--bg-elevated)]"
              >
                <span className="flex items-center gap-3">
                  <span className="relative shrink-0">
                    <AnelProgresso completos={up.completos} total={up.total} cor="var(--accent)" tamanho={52} espessura={1.7} trilha={0.2} />
                    <span className="absolute inset-0 flex items-center justify-center text-[11px] font-bold tabular-nums" style={{ color: "var(--text-primary)" }}>{pct(up.completos, up.total)} %</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 text-sm font-bold leading-tight" style={{ color: "var(--text-primary)" }}>
                      {up.nome}
                      {up.slug === aquiVas && <span className="rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white" style={{ backgroundColor: "var(--accent)" }}>Aquí vas</span>}
                    </span>
                    <span className="block text-[11px] tabular-nums" style={{ color: "var(--text-secondary)" }}>{up.completos} de {up.total} temas</span>
                  </span>
                  <ChevronDown className={`h-4 w-4 shrink-0 motion-safe:transition-transform ${aberta ? "rotate-180" : ""}`} style={{ color: "var(--text-muted)" }} aria-hidden="true" />
                </span>
                {/* Um ponto por matéria, na cor dela: cheio se já começou, só o contorno se não */}
                <span className="flex flex-wrap items-center gap-1.5" aria-label={`${up.materias.length} materias`}>
                  {up.materias.map((m) => {
                    const cor = corDa(m.cor);
                    return (
                      <Dica key={m.slug} texto={`${m.nome}: ${m.completos} de ${m.total}`}>
                        <span
                          className="h-2.5 w-2.5 rounded-full border"
                          style={{ borderColor: m.completos > 0 ? cor : "var(--text-muted)", backgroundColor: m.completos > 0 ? cor : "transparent", opacity: m.completos > 0 ? 1 : 0.6 }}
                        />
                      </Dica>
                    );
                  })}
                  <span className="ml-1 text-[11px]" style={{ color: "var(--text-muted)" }}>{up.materias.length} materia{up.materias.length !== 1 ? "s" : ""}</span>
                </span>
              </button>

              {aberta && (
                <ul id={idPainel} className="flex flex-wrap justify-center gap-y-1 border-t border-[var(--border)] p-2">
                  {materias.map((m) => {
                    const cor = corDa(m.cor);
                    return (
                      <li key={m.slug} className="w-1/4">
                          <Link
                            href={m.path}
                            data-som="cartao"
                            title={ROTULO_ESTADO[estado(m)]}
                            className="group/bolha flex flex-col items-center gap-1 rounded-xl px-1 py-2 text-center no-underline transition-colors hover:bg-[var(--bg-elevated)]"
                        >
                          <span className="relative flex h-12 w-12 items-center justify-center" role="img" aria-label={`${m.nome}: ${m.completos} de ${m.total} temas completos, ${ROTULO_ESTADO[estado(m)].toLowerCase()}`}>
                            <span className="absolute inset-0"><AnelProgresso completos={m.completos} total={m.total} cor={cor} tamanho={48} espessura={0.8} trilha={0.2} /></span>
                            <EsferaDaMateria nome={m.nome} cor={cor} ativa={m.completos > 0} pequena />
                          </span>
                          <span className="line-clamp-2 text-[11px] font-semibold leading-tight" style={{ color: "var(--text-primary)" }}>{m.nome}</span>
                          <span className="text-[10px] tabular-nums" style={{ color: estado(m) === 0 ? cor : "var(--text-secondary)" }}>{m.completos} de {m.total}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
