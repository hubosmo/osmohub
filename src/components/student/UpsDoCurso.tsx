"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { AnelProgresso } from "@/components/student/AnelProgresso";
import { EsferaDaMateria } from "@/components/student/EsferaDaMateria";
import { useArrastarParaRolar } from "@/hooks/useArrastarParaRolar";
import { corValida } from "@/lib/brand";
import { corLegivel } from "@/lib/cor";
import type { ProgressoUp } from "@/lib/db/meu-progresso";

const POR_LINHA = 6;

// Estado de uma UP ou matéria: 0 em curso, 1 sem começar, 2 completa (o que o aluno já começou vem primeiro)
const estado = (x: { completos: number; total: number }) => (x.total > 0 && x.completos >= x.total ? 2 : x.completos > 0 ? 0 : 1);
const ROTULO_ESTADO = ["En curso", "Sin empezar", "Completa"];
const pct = (completos: number, total: number) => (total > 0 ? Math.round((completos / total) * 100) : 0);
const corDa = (cor: string | null) => {
  const escolhida = corValida(cor);
  return escolhida ? corLegivel(escolhida) : "var(--accent)";
};

// As UPs do curso em linhas de até seis, todas fechadas ao abrir a página. No celular aparecem três e a ponta da quarta, e a linha
// desliza para o lado. Tocar numa UP mostra as matérias dela logo abaixo da linha. `aquiVas` é a UP do último tema visto.
export function UpsDoCurso({ ups, aquiVas }: { ups: ProgressoUp[]; aquiVas?: string }) {
  const [aberta, setAberta] = useState<string | null>(null);

  const contagem = [0, 0, 0];
  for (const up of ups) contagem[estado(up)]++;
  const resumo = [
    `${ups.length} unidad${ups.length !== 1 ? "es" : ""}`,
    contagem[0] > 0 && `${contagem[0]} en curso`,
    contagem[2] > 0 && `${contagem[2]} completa${contagem[2] !== 1 ? "s" : ""}`,
    contagem[1] > 0 && `${contagem[1]} sin empezar`,
  ].filter(Boolean).join(" · ");

  const linhas = Array.from({ length: Math.ceil(ups.length / POR_LINHA) }, (_, i) => ups.slice(i * POR_LINHA, (i + 1) * POR_LINHA));

  return (
    <>
      <p className="mb-3 text-xs" style={{ color: "var(--text-secondary)" }}>{resumo}</p>
      <div className="flex flex-col gap-2">
        {linhas.map((linha) => (
          <LinhaDeUps key={linha[0].slug} ups={linha} aberta={aberta} aquiVas={aquiVas} onAlternar={(slug) => setAberta((atual) => (atual === slug ? null : slug))} />
        ))}
      </div>
    </>
  );
}

function LinhaDeUps({ ups, aberta, aquiVas, onAlternar }: { ups: ProgressoUp[]; aberta: string | null; aquiVas?: string; onAlternar: (slug: string) => void }) {
  const fileira = useArrastarParaRolar<HTMLDivElement>();
  const up = ups.find((u) => u.slug === aberta);

  return (
    <div className="min-w-0">
      <div ref={fileira} className="scrollbar-none flex min-w-0 snap-x gap-2 overflow-x-auto py-1">
        {ups.map((u) => {
          const estaAberta = u.slug === aberta;
          return (
            <button
              key={u.slug}
              type="button"
              onClick={() => onAlternar(u.slug)}
              aria-expanded={estaAberta}
              aria-controls={`up-${u.slug}`}
              data-som="cartao"
              className="sombra-cartao flex w-[calc((100%-1.5rem)/3.3)] shrink-0 snap-start cursor-pointer flex-col items-center gap-1 rounded-xl border px-1.5 py-2.5 text-center sm:w-[calc((100%-1.5rem)/4)] lg:w-[calc((100%-2.5rem)/6)]"
              style={{ ...VIDRO_FOSCO, borderColor: estaAberta || u.slug === aquiVas ? "var(--accent)" : "var(--border)" }}
            >
              <span className="relative">
                <AnelProgresso completos={u.completos} total={u.total} cor="var(--accent)" tamanho={44} espessura={1.7} trilha={0.2} />
                <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold tabular-nums" style={{ color: "var(--text-primary)" }}>{pct(u.completos, u.total)} %</span>
              </span>
              <span className="line-clamp-1 text-xs font-bold" style={{ color: "var(--text-primary)" }}>{u.nome}</span>
              <span className="text-[10px] tabular-nums" style={{ color: "var(--text-secondary)" }}>{u.completos} de {u.total} temas</span>
              <span className="flex h-4 items-center gap-1">
                {u.slug === aquiVas && <span className="rounded-full px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-white" style={{ backgroundColor: "var(--accent)" }}>Aquí vas</span>}
                <ChevronDown className={`h-3.5 w-3.5 motion-safe:transition-transform ${estaAberta ? "rotate-180" : ""}`} style={{ color: "var(--text-muted)" }} aria-hidden="true" />
              </span>
            </button>
          );
        })}
      </div>

      {up && (
        <div id={`up-${up.slug}`} className="entra mt-1 rounded-xl border border-[var(--border)] p-2" style={VIDRO_FOSCO}>
          <p className="px-2 pt-1 text-xs font-bold" style={{ color: "var(--text-primary)" }}>{up.nome} · {up.materias.length} materia{up.materias.length !== 1 ? "s" : ""}</p>
          <ul className="flex flex-wrap justify-center gap-y-1">
            {[...up.materias].sort((x, y) => estado(x) - estado(y)).map((m) => {
              const cor = corDa(m.cor);
              return (
                <li key={m.slug} className="w-1/4 sm:w-28">
                  <Link href={m.path} data-som="cartao" title={ROTULO_ESTADO[estado(m)]} className="group/bolha flex flex-col items-center gap-1 rounded-xl px-1 py-2 text-center no-underline transition-colors hover:bg-[var(--bg-elevated)]">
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
        </div>
      )}
    </div>
  );
}
