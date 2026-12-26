"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { CalendarDays, ChevronRight, Plus } from "lucide-react";
import { AlturaSuave } from "@/components/ui/AlturaSuave";
import { EstadoVazio } from "@/components/student/EstadoVazio";
import { DiaModal } from "@/components/student/calendario/DiaModal";
import { EventoModal } from "@/components/student/calendario/EventoModal";
import { ListaDeFechas } from "@/components/student/calendario/ListaDeFechas";
import { MesCalendario } from "@/components/student/calendario/MesCalendario";
import { SemanaCalendario } from "@/components/student/calendario/SemanaCalendario";
import { useIsMobile } from "@/hooks/useIsMobile";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import type { Evento } from "@/lib/calendario";
import type { CursoComUps } from "@/lib/db/calendario";
import { temasDeHoje, type Plano } from "@/lib/plano-estudo";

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
  const [dia, setDia] = useState<string | null>(null);
  // Dia com datas mostra o que há nele; dia vazio já abre o formulário
  const abrirDia = (fecha: string) => (eventos.some((e) => e.fecha === fecha) ? setDia(fecha) : abrir(null, fecha));
  const doDiaAoFormulario = (evento: Evento | null, fecha: string) => { setDia(null); abrir(evento, fecha); };

  const lista = Object.values(planos);
  const faltam = temasDeHoje(lista).pendentes.length;
  // Os planos moram na outra aba: esta linha lembra o que há neles para hoje
  const atalhoDoPlano = lista.length > 0 && (
    <Link href="/plan-de-estudios/planes" data-som="clique" className="my-1 flex w-fit items-center gap-1 px-2 py-1 text-sm font-semibold text-[var(--text-primary)] no-underline transition-colors hover:text-[var(--accent)]">
      {faltam ? `Hoy te toca: ${faltam} ${faltam === 1 ? "tema" : "temas"} de tu plan` : "Ver mi plan de estudio"}
      <ChevronRight className="h-4 w-4 shrink-0" style={{ color: "var(--accent)" }} aria-hidden="true" />
    </Link>
  );

  return (
    <div className="flex flex-col gap-4 pb-20 lg:pb-0">
      <LoadingButton onClick={() => abrir(null)} className="hidden py-2.5 lg:inline-flex lg:w-52 lg:self-end"><Plus className="h-4 w-4" aria-hidden="true" /> Agregar fecha</LoadingButton>

      {/* A semana em cima, com o mês inteiro a um toque */}
      <section className="rounded-xl border border-[var(--border)] p-3 lg:p-5" style={{ ...VIDRO_FOSCO, color: "var(--text-primary)" }}>
        <AlturaSuave>
          <div key={String(verMes)} className="entra">
            {verMes ? <MesCalendario hoje={hoje} eventos={eventos} onDia={abrirDia} /> : <SemanaCalendario hoje={hoje} eventos={eventos} onDia={abrirDia} />}
          </div>
        </AlturaSuave>
        <button type="button" onClick={() => setVerMes((v) => !v)} aria-expanded={verMes} className="mt-2 w-full cursor-pointer text-xs font-semibold" style={{ color: "var(--accent)" }}>
          {verMes ? "Ver solo la semana" : "Ver el mes"}
        </button>
      </section>

      {eventos.length === 0 && <EstadoVazio compacto selo={["tus", "fechas"]} icone={CalendarDays} texto="Agrega tu próximo parcial, elige lo que entra y armamos tu plan de estudio." />}

      <section className="rounded-xl border border-[var(--border)] p-4" style={VIDRO_FOSCO}>
        <ListaDeFechas eventos={eventos} hoje={hoje} avisoDeHoje={atalhoDoPlano} onAbrir={(e) => abrir(e)} />
      </section>

      {/* No <body>: a transição de página prenderia o botão fixo ao conteúdo */}
      {celular && createPortal(
        <button type="button" onClick={() => abrir(null)} aria-label="Agregar fecha" className="btn-capa fixed right-4 z-30 flex h-14 w-14 cursor-pointer items-center justify-center rounded-full text-white shadow-lg" style={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + 1rem)", backgroundColor: "var(--accent)" }}>
          <Plus className="h-6 w-6" aria-hidden="true" />
        </button>,
        document.body,
      )}

      <DiaModal fecha={dia} hoje={hoje} eventos={eventos} onAbrir={(e) => doDiaAoFormulario(e, e.fecha)} onAgregar={(f) => doDiaAoFormulario(null, f)} onClose={() => setDia(null)} />
      <EventoModal key={modal.vez} aberto={modal.aberto} evento={modal.evento} fechaInicial={modal.fecha} hoje={hoje} cursos={cursos} onClose={() => setModal((m) => ({ ...m, aberto: false }))} />
    </div>
  );
}
