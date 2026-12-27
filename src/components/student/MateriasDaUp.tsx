"use client";

import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ChevronRight, X } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { AnelProgresso } from "@/components/student/AnelProgresso";
import { BarraDeProgresso } from "@/components/student/BarraDeProgresso";
import { EsferaDaMateria } from "@/components/student/EsferaDaMateria";
import { useIsMobile } from "@/hooks/useIsMobile";
import { corValida } from "@/lib/brand";
import { corLegivel } from "@/lib/cor";
import { BOTTOM_SHEET, SHEET_TRANSITION } from "@/lib/motion";
import type { ProgressoUp } from "@/lib/db/meu-progresso";

const corDa = (cor: string | null) => {
  const escolhida = corValida(cor);
  return escolhida ? corLegivel(escolhida) : "var(--accent)";
};
// 0 em curso, 1 sem começar, 2 completa
const ordem = (m: { completos: number; total: number }) => (m.total > 0 && m.completos >= m.total ? 2 : m.completos > 0 ? 0 : 1);
const GRUPOS = ["En curso", "Sin empezar", "Completas"];
const temas = (n: number) => `${n} tema${n !== 1 ? "s" : ""}`;

type Materia = ProgressoUp["materias"][number];

// Só quem já começou tem barra; as outras linhas são mais baixas
function LinhaDaMateria({ materia: m }: { materia: Materia }) {
  const cor = corDa(m.cor);
  const estado = ordem(m);
  return (
    <li className="shrink-0">
      <Link href={m.path} data-som="clique" className={`canto-pilula group flex items-center gap-3 rounded-xl border border-[var(--border)] pl-2 pr-4 no-underline transition-colors hover:bg-[var(--bg-elevated)] ${estado === 0 ? "h-14" : "h-12"}`}>
        {/* Sem começar: a cor da matéria, mais suave */}
        <span aria-hidden="true" className={`flex h-9 w-9 shrink-0 items-center justify-center ${estado === 1 ? "opacity-55" : ""}`}>
          <EsferaDaMateria nome={m.nome} cor={cor} ativa pequena />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-semibold group-hover:text-[var(--accent)]" style={{ color: "var(--text-primary)" }}>{m.nome}</span>
          {estado === 0 ? (
            <span className="mt-1 block"><BarraDeProgresso completos={m.completos} total={m.total} cor={cor} rotulo={`Temas completos de ${m.nome}`} /></span>
          ) : (
            <span className="block text-[11px] tabular-nums" style={{ color: estado === 2 ? "var(--success)" : "var(--text-muted)" }}>
              {estado === 2 ? `${temas(m.total)} completos` : `${temas(m.total)} por empezar`}
            </span>
          )}
        </span>
        {estado === 0 && <span className="shrink-0 text-[11px] tabular-nums" style={{ color: "var(--text-secondary)" }}>{m.completos} de {m.total}</span>}
        <ChevronRight className="h-4 w-4 shrink-0" style={{ color: "var(--text-muted)" }} aria-hidden="true" />
      </Link>
    </li>
  );
}

const semAssinatura = () => () => {};

// As matérias de uma UP: folha que sobe de baixo no celular e janela no computador, com a próxima a estudar no topo e as demais agrupadas por estado
export function MateriasDaUp({ up, onFechar }: { up: ProgressoUp | null; onFechar: () => void }) {
  const celular = useIsMobile(640);
  // O portal só existe no navegador; fora dos contêineres com animação, o popup cobre a tela toda
  const noNavegador = useSyncExternalStore(semAssinatura, () => true, () => false);
  if (!noNavegador) return null;

  const materias = up ? [...up.materias].sort((x, y) => ordem(x) - ordem(y)) : [];
  // O que fazer agora: a primeira em curso ou, sem nenhuma, a primeira sem começar
  const siguiente = materias.find((m) => ordem(m) < 2);

  return createPortal(
    <Modal
      open={up !== null}
      onClose={onFechar}
      label={up ? `Materias de ${up.nome}` : "Materias"}
      maxWidth="max-w-md"
      {...(celular
        ? { panelVariants: BOTTOM_SHEET, transition: SHEET_TRANSITION, containerClassName: "items-end p-0", panelClassName: "rounded-b-none", arrastavel: true }
        : {})}
    >
      {up && (
        <div className="px-4 pb-4 pt-2 sm:p-5">
          <div className="mb-3 flex items-center gap-3">
            <span className="relative shrink-0">
              <AnelProgresso completos={up.completos} total={up.total} cor="var(--accent)" tamanho={48} espessura={1.7} trilha={0.2} />
              <span className="absolute inset-0 flex items-center justify-center text-[11px] font-bold tabular-nums" style={{ color: "var(--text-primary)" }}>
                {up.total > 0 ? Math.round((up.completos / up.total) * 100) : 0} %
              </span>
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>{up.nome}</h3>
              <p className="text-xs tabular-nums" style={{ color: "var(--text-muted)" }}>{up.completos} de {up.total} temas · {up.materias.length} materia{up.materias.length !== 1 ? "s" : ""}</p>
            </div>
            <button type="button" onClick={onFechar} aria-label="Cerrar" className="cursor-pointer self-start" style={{ color: "var(--text-muted)" }}>
              <X className="h-5 w-5" />
            </button>
          </div>

          {siguiente && (
            <div className="canto-pilula mb-3 flex items-center gap-3 rounded-xl py-2.5 pl-2 pr-3" style={{ border: "1px solid var(--accent)", backgroundColor: "var(--accent-subtle)" }}>
              <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center">
                <EsferaDaMateria nome={siguiente.nome} cor={corDa(siguiente.cor)} ativa pequena />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
                  Siguiente{ordem(siguiente) === 0 ? ` · ${siguiente.completos} de ${siguiente.total}` : ""}
                </span>
                <span className="block truncate text-sm font-bold" style={{ color: "var(--text-primary)" }}>{siguiente.nome}</span>
              </span>
              <Link href={siguiente.path} data-som="clique" className="btn-capa shrink-0 rounded-full px-4 py-2 text-xs font-bold text-white no-underline" style={{ backgroundColor: "var(--accent)" }}>
                {ordem(siguiente) === 0 ? "Continuar" : "Comenzar"}
              </Link>
            </div>
          )}

          <div className="rolagem-sistema max-h-[60vh] overflow-y-auto">
            {GRUPOS.map((titulo, g) => {
              // A que está em «Siguiente» não se repete na lista
              const doGrupo = materias.filter((m) => ordem(m) === g && m !== siguiente);
              if (doGrupo.length === 0) return null;
              return (
                <section key={titulo} className="mb-2 last:mb-0">
                  <h4 className="mb-1.5 text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>{titulo}</h4>
                  <ul className="flex flex-col gap-1.5">
                    {doGrupo.map((m) => <LinhaDaMateria key={m.slug} materia={m} />)}
                  </ul>
                </section>
              );
            })}
          </div>
        </div>
      )}
    </Modal>,
    document.body,
  );
}
