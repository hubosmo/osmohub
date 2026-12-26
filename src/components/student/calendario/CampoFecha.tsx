"use client";

import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { MesCalendario } from "@/components/student/calendario/MesCalendario";
import { fechaCorta } from "@/lib/calendario";

// Data do formulário com o nosso calendário (o do navegador não dá para estilizar). Abre dentro do formulário, para
// não ser cortado pela janela.
export function CampoFecha({ valor, hoje, onChange }: { valor: string; hoje: string; onChange: (fecha: string) => void }) {
  const [aberto, setAberto] = useState(false);
  return (
    <div className="flex flex-col gap-1">
      <span id="rotulo-fecha" className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>Fecha</span>
      <button type="button" onClick={() => setAberto((a) => !a)} aria-expanded={aberto} aria-describedby="rotulo-fecha" className="flex cursor-pointer items-center justify-between gap-2 rounded-full border px-4 py-2 text-sm" style={{ borderColor: aberto ? "var(--accent)" : "var(--border)", backgroundColor: "var(--bg-elevated)", color: "var(--text-primary)" }}>
        {fechaCorta(valor)} {valor.slice(0, 4)}
        <CalendarDays className="h-4 w-4 shrink-0" style={{ color: "var(--text-muted)" }} aria-hidden="true" />
      </button>
      {aberto && (
        <div className="mt-1 rounded-2xl border p-3" style={{ borderColor: "var(--border)", color: "var(--text-primary)" }}>
          <MesCalendario hoje={hoje} selecionado={valor} onDia={(fecha) => { onChange(fecha); setAberto(false); }} />
        </div>
      )}
    </div>
  );
}
