"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { AnelProgresso } from "@/components/student/AnelProgresso";
import { MateriasDaUp } from "@/components/student/MateriasDaUp";
import { useArrastarParaRolar } from "@/hooks/useArrastarParaRolar";
import type { ProgressoUp } from "@/lib/db/meu-progresso";

const POR_LINHA = 6;

// Estado de uma UP: 0 em curso, 1 sem começar, 2 completa (o que o aluno já começou vem primeiro)
const estado = (x: { completos: number; total: number }) => (x.total > 0 && x.completos >= x.total ? 2 : x.completos > 0 ? 0 : 1);
const pct = (completos: number, total: number) => (total > 0 ? Math.round((completos / total) * 100) : 0);

// As UPs do curso em linhas de até seis, todas fechadas ao abrir a página. No celular aparecem três e a ponta da quarta, e a linha
// desliza para o lado. Tocar numa UP abre um popup com as matérias dela. `aquiVas` é a UP do último tema visto.
export function UpsDoCurso({ ups, aquiVas }: { ups: ProgressoUp[]; aquiVas?: string }) {
  const [aberta, setAberta] = useState<string | null>(null);
  const upAberta = ups.find((u) => u.slug === aberta) ?? null;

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
          <LinhaDeUps key={linha[0].slug} ups={linha} aquiVas={aquiVas} onAbrir={setAberta} />
        ))}
      </div>
      <MateriasDaUp up={upAberta} onFechar={() => setAberta(null)} />
    </>
  );
}

function LinhaDeUps({ ups, aquiVas, onAbrir }: { ups: ProgressoUp[]; aquiVas?: string; onAbrir: (slug: string) => void }) {
  const fileira = useArrastarParaRolar<HTMLDivElement>();

  return (
    <div ref={fileira} className="scrollbar-none flex min-w-0 snap-x gap-2 overflow-x-auto py-1">
      {ups.map((u) => (
        <button
          key={u.slug}
          type="button"
          onClick={() => onAbrir(u.slug)}
          aria-haspopup="dialog"
          data-som="cartao"
          className="sombra-cartao flex w-[calc((100%-1.5rem)/3.3)] shrink-0 snap-start cursor-pointer flex-col items-center gap-1 rounded-xl border px-1.5 py-2.5 text-center sm:w-[calc((100%-1.5rem)/4)] lg:w-[calc((100%-2.5rem)/6)]"
          style={{ ...VIDRO_FOSCO, borderColor: u.slug === aquiVas ? "var(--accent)" : "var(--border)" }}
        >
          <span className="relative">
            <AnelProgresso completos={u.completos} total={u.total} cor="var(--accent)" tamanho={44} espessura={1.7} trilha={0.2} />
            <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold tabular-nums" style={{ color: "var(--text-primary)" }}>{pct(u.completos, u.total)} %</span>
          </span>
          <span className="line-clamp-1 text-xs font-bold" style={{ color: "var(--text-primary)" }}>{u.nome}</span>
          <span className="text-[10px] tabular-nums" style={{ color: "var(--text-secondary)" }}>{u.completos} de {u.total} temas</span>
          <span className="flex h-4 items-center gap-1">
            {u.slug === aquiVas ? (
              <span className="rounded-full px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-white" style={{ backgroundColor: "var(--accent)" }}>Aquí vas</span>
            ) : (
              <ChevronRight className="h-3.5 w-3.5" style={{ color: "var(--text-muted)" }} aria-hidden="true" />
            )}
          </span>
        </button>
      ))}
    </div>
  );
}
