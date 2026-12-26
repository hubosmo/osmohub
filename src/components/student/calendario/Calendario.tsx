"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { CalendarDays, Plus } from "lucide-react";
import { EstadoVazio } from "@/components/student/EstadoVazio";
import { EventoModal } from "@/components/student/calendario/EventoModal";
import { ListaDeFechas } from "@/components/student/calendario/ListaDeFechas";
import { MesCalendario } from "@/components/student/calendario/MesCalendario";
import { PlanoDoParcial } from "@/components/student/calendario/PlanoDoParcial";
import { SemanaCalendario } from "@/components/student/calendario/SemanaCalendario";
import { useIsMobile } from "@/hooks/useIsMobile";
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
  const celular = useIsMobile(1024);
  const abrir = (evento: Evento | null, fecha = hoje) => setModal((m) => ({ aberto: true, evento, fecha, vez: m.vez + 1 }));
  // Dia com uma data só abre ela; vazio ou com várias, abre uma nova (as outras estão na lista)
  const abrirDia = (fecha: string) => {
    const doDia = eventos.filter((e) => e.fecha === fecha);
    abrir(doDia.length === 1 ? doDia[0] : null, fecha);
  };

  const mesVisivel = <MesCalendario hoje={hoje} eventos={eventos} onDia={abrirDia} />;

  return (
    <div className="flex flex-col gap-4 pb-20 lg:pb-0">
      <LoadingButton onClick={() => abrir(null)} className="hidden py-2.5 lg:inline-flex lg:w-52 lg:self-end"><Plus className="h-4 w-4" aria-hidden="true" /> Agregar fecha</LoadingButton>

      {/* No celular: a semana em cima, com o mês inteiro a um toque */}
      <section className="rounded-xl border border-[var(--border)] p-3 lg:hidden" style={{ ...VIDRO_FOSCO, color: "var(--text-primary)" }}>
        {verMes ? mesVisivel : <SemanaCalendario hoje={hoje} eventos={eventos} onDia={abrirDia} />}
        <button type="button" onClick={() => setVerMes((v) => !v)} aria-expanded={verMes} className="mt-2 w-full cursor-pointer text-xs font-semibold" style={{ color: "var(--accent)" }}>
          {verMes ? "Ver solo la semana" : "Ver el mes"}
        </button>
      </section>

      {eventos.length === 0 && <EstadoVazio compacto selo={["tus", "fechas"]} icone={CalendarDays} texto="Agrega tu próximo parcial, elige lo que entra y armamos tu plan de estudio." />}

      {eventos.filter((e) => planos[e.id]).map((e) => <PlanoDoParcial key={e.id} evento={e} plano={planos[e.id]} hoje={hoje} onEditar={() => abrir(e)} />)}

      {/* No celular, as datas que já têm card acima não se repetem na lista */}
      <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
        <section className={`rounded-xl border border-[var(--border)] p-4 lg:order-2 lg:block ${eventos.some((e) => !planos[e.id]) ? "" : "hidden"}`} style={VIDRO_FOSCO}>
          <ListaDeFechas eventos={eventos} hoje={hoje} comCard={planos} onAbrir={(e) => abrir(e)} />
        </section>
        <section className="hidden rounded-xl border border-[var(--border)] p-4 lg:order-1 lg:block" style={{ ...VIDRO_FOSCO, color: "var(--text-primary)" }}>
          {mesVisivel}
        </section>
      </div>

      {/* No <body>: a transição de página prenderia o botão fixo ao conteúdo */}
      {celular && createPortal(
        <button type="button" onClick={() => abrir(null)} aria-label="Agregar fecha" className="btn-capa fixed right-4 z-30 flex h-14 w-14 cursor-pointer items-center justify-center rounded-full text-white shadow-lg" style={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + 1rem)", backgroundColor: "var(--accent)" }}>
          <Plus className="h-6 w-6" aria-hidden="true" />
        </button>,
        document.body,
      )}

      <EventoModal key={modal.vez} aberto={modal.aberto} evento={modal.evento} fechaInicial={modal.fecha} cursos={cursos} onClose={() => setModal((m) => ({ ...m, aberto: false }))} />
    </div>
  );
}
