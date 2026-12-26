"use client";

import { useState } from "react";
import { ClipboardList, Plus } from "lucide-react";
import { EstadoVazio } from "@/components/student/EstadoVazio";
import { EventoModal } from "@/components/student/calendario/EventoModal";
import { PlanoDoParcial } from "@/components/student/calendario/PlanoDoParcial";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { fechaCorta, tipoDoEvento, type Evento } from "@/lib/calendario";
import type { CursoComUps } from "@/lib/db/calendario";
import type { Plano } from "@/lib/plano-estudo";

interface Props {
  hoje: string;
  eventos: Evento[];
  planos: Record<string, Plano>;
  cursos: CursoComUps[];
}

// Aba «Mis planes»: um card por parcial com plano, e as provas marcadas que ainda não têm (ADR 0047)
export function MisPlanes({ hoje, eventos, planos, cursos }: Props) {
  // `vez` recria o formulário a cada abertura
  const [modal, setModal] = useState<{ aberto: boolean; evento: Evento | null; vez: number }>({ aberto: false, evento: null, vez: 0 });
  const abrir = (evento: Evento | null) => setModal((m) => ({ aberto: true, evento, vez: m.vez + 1 }));
  const comPlano = eventos.filter((e) => planos[e.id]);
  const semPlano = eventos.filter((e) => e.fecha >= hoje && !planos[e.id] && tipoDoEvento(e.tipo).conPlan);

  return (
    <div className="flex flex-col gap-4">
      <LoadingButton onClick={() => abrir(null)} className="py-2.5 lg:w-52 lg:self-end"><Plus className="h-4 w-4" aria-hidden="true" /> Crear plan</LoadingButton>

      {comPlano.length === 0 && <EstadoVazio compacto selo={["tus", "planes"]} icone={ClipboardList} texto="Elige la fecha de tu parcial y lo que entra: repartimos los temas en los días que te quedan." />}

      {comPlano.map((e) => <PlanoDoParcial key={e.id} evento={e} plano={planos[e.id]} hoje={hoje} onEditar={() => abrir(e)} />)}

      {semPlano.length > 0 && (
        <section aria-label="Parciales sin plan" className="flex flex-col gap-2">
          <h2 className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>Agendados sin plan</h2>
          {semPlano.map((e) => (
            <button key={e.id} type="button" onClick={() => abrir(e)} className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-[var(--border)] px-4 py-3 text-left transition-colors hover:border-[var(--accent)]" style={{ backgroundColor: "var(--bg-surface)" }}>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{e.titulo}</span>
                <span className="block text-xs" style={{ color: "var(--text-muted)" }}>{fechaCorta(e.fecha)}</span>
              </span>
              <span className="shrink-0 text-xs font-semibold" style={{ color: "var(--accent)" }}>Crear plan</span>
            </button>
          ))}
        </section>
      )}

      <EventoModal key={modal.vez} aberto={modal.aberto} evento={modal.evento} fechaInicial={modal.evento?.fecha ?? hoje} hoje={hoje} cursos={cursos} querPlano onClose={() => setModal((m) => ({ ...m, aberto: false }))} />
    </div>
  );
}
