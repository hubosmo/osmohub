"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DIAS_SEMANA, MESES, diaDaSemana, somarDias, type Evento } from "@/lib/calendario";

// A semana começa na segunda
const CABECALHO = [...DIAS_SEMANA.slice(1), DIAS_SEMANA[0]];

export function MesCalendario({ hoje, eventos, onDia }: { hoje: string; eventos: Evento[]; onDia: (fecha: string) => void }) {
  const [mes, setMes] = useState(hoje.slice(0, 7));
  const primeiro = `${mes}-01`;
  const [ano, numero] = mes.split("-").map(Number);
  const totalDias = new Date(Date.UTC(ano, numero, 0)).getUTCDate();
  const vazios = (diaDaSemana(primeiro) + 6) % 7;
  const mudar = (n: number) => setMes(new Date(Date.UTC(ano, numero - 1 + n, 1)).toISOString().slice(0, 7));
  const seta = "cursor-pointer rounded-lg p-2 transition-colors hover:bg-[var(--bg-elevated)]";

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <button type="button" onClick={() => mudar(-1)} aria-label="Mes anterior" className={seta}><ChevronLeft className="h-4 w-4" aria-hidden="true" /></button>
        <p className="text-sm font-bold" aria-live="polite">{MESES[numero - 1]} {ano}</p>
        <button type="button" onClick={() => mudar(1)} aria-label="Mes siguiente" className={seta}><ChevronRight className="h-4 w-4" aria-hidden="true" /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {CABECALHO.map((d) => <span key={d} className="py-1 text-[11px] font-semibold uppercase" style={{ color: "var(--text-muted)" }}>{d}</span>)}
        {Array.from({ length: vazios }, (_, i) => <span key={`v${i}`} />)}
        {Array.from({ length: totalDias }, (_, i) => {
          const fecha = somarDias(primeiro, i);
          const doDia = eventos.filter((e) => e.fecha === fecha);
          return (
            <button
              key={fecha} type="button" onClick={() => onDia(fecha)}
              aria-label={`${i + 1} de ${MESES[numero - 1]}${doDia.length ? `: ${doDia.map((e) => e.titulo).join(", ")}` : ", agregar fecha"}`}
              title={doDia.map((e) => e.titulo).join(" · ") || undefined}
              className="relative mx-auto flex h-10 w-10 cursor-pointer flex-col items-center justify-center rounded-full border text-sm leading-none transition-colors hover:bg-[var(--bg-elevated)]"
              style={{ borderColor: fecha === hoje ? "var(--accent)" : "transparent", backgroundColor: doDia.length ? "var(--bg-elevated)" : undefined, fontWeight: doDia.length ? 700 : 400 }}
            >
              {i + 1}
              <span className="absolute bottom-1.5 h-1 w-1 rounded-full" style={{ backgroundColor: doDia.length ? "var(--accent)" : "transparent" }} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
