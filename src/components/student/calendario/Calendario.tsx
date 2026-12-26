"use client";

import { useState } from "react";
import { CalendarDays, Plus } from "lucide-react";
import { EstadoVazio } from "@/components/student/EstadoVazio";
import { EventoModal } from "@/components/student/calendario/EventoModal";
import { ListaDeFechas } from "@/components/student/calendario/ListaDeFechas";
import { MesCalendario } from "@/components/student/calendario/MesCalendario";
import { PlanoDoParcial } from "@/components/student/calendario/PlanoDoParcial";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import type { Evento } from "@/lib/calendario";
import type { CursoComUps } from "@/lib/db/calendario";
import type { Plano } from "@/lib/plano-estudo";

interface Props {
  hoje: string;
  eventos: Evento[];
  planos: Record<string, Plano>;
  cursos: CursoComUps[];
}

export function Calendario({ hoje, eventos, planos, cursos }: Props) {
  // `vez` recria o formulário a cada abertura
  const [modal, setModal] = useState<{ aberto: boolean; evento: Evento | null; fecha: string; vez: number }>({ aberto: false, evento: null, fecha: hoje, vez: 0 });
  const [verMes, setVerMes] = useState(false);
  const abrir = (evento: Evento | null, fecha = hoje) => setModal((m) => ({ aberto: true, evento, fecha, vez: m.vez + 1 }));
  // Dia com uma data só abre ela; vazio ou com várias, abre uma nova (as outras estão na lista)
  const abrirDia = (fecha: string) => {
    const doDia = eventos.filter((e) => e.fecha === fecha);
    abrir(doDia.length === 1 ? doDia[0] : null, fecha);
  };

  return (
    <div className="flex flex-col gap-4">
      <LoadingButton onClick={() => abrir(null)} className="py-2.5 sm:w-52 sm:self-end"><Plus className="h-4 w-4" aria-hidden="true" /> Agregar fecha</LoadingButton>

      {eventos.length === 0 && <EstadoVazio compacto selo={["tus", "fechas"]} icone={CalendarDays} texto="Agrega tu próximo parcial, elige lo que entra y armamos tu plan de estudio." />}

      {eventos.filter((e) => planos[e.id]).map((e) => <PlanoDoParcial key={e.id} evento={e} plano={planos[e.id]} hoje={hoje} onEditar={() => abrir(e)} />)}

      {/* No celular a lista vem primeiro e o mês fica recolhido */}
      <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
        <section className="rounded-xl border border-[var(--border)] p-4 lg:order-2" style={VIDRO_FOSCO}>
          <ListaDeFechas eventos={eventos} hoje={hoje} onAbrir={(e) => abrir(e)} />
        </section>
        <button type="button" onClick={() => setVerMes((v) => !v)} aria-expanded={verMes} className="cursor-pointer text-sm font-semibold lg:hidden" style={{ color: "var(--accent)" }}>
          {verMes ? "Ocultar el mes" : "Ver el mes"}
        </button>
        <section className={`rounded-xl border border-[var(--border)] p-4 lg:order-1 lg:block ${verMes ? "" : "hidden"}`} style={{ ...VIDRO_FOSCO, color: "var(--text-primary)" }}>
          <MesCalendario hoje={hoje} eventos={eventos} onDia={abrirDia} />
        </section>
      </div>

      <EventoModal key={modal.vez} aberto={modal.aberto} evento={modal.evento} fechaInicial={modal.fecha} cursos={cursos} onClose={() => setModal((m) => ({ ...m, aberto: false }))} />
    </div>
  );
}
