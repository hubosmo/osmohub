"use client";

import { Plus } from "lucide-react";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { Modal } from "@/components/ui/Modal";
import { FilaDeEvento } from "@/components/student/calendario/FilaDeEvento";
import { QuadroData } from "@/components/student/calendario/QuadroData";
import { diasHasta, faltaPara, fechaCorta, type Evento } from "@/lib/calendario";

interface Props {
  fecha: string | null; // null: fechada
  hoje: string;
  eventos: Evento[];
  onAbrir: (e: Evento) => void;
  onAgregar: (fecha: string) => void;
  onClose: () => void;
}

// Dia que já tem datas: mostra o que há nele antes de agendar mais
export function DiaModal({ fecha, hoje, eventos, onAbrir, onAgregar, onClose }: Props) {
  const dias = fecha ? diasHasta(fecha, hoje) : 0;
  return (
    <Modal open={Boolean(fecha)} onClose={onClose} label="Fechas del día" maxWidth="max-w-md">
      {fecha && (
        <div className="flex flex-col gap-4 p-5">
          <div className="flex items-center gap-3">
            <QuadroData fecha={fecha} urgente={dias === 0 || dias === 1} />
            <div>
              <h2 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>{fechaCorta(fecha)}</h2>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>{dias === 0 ? "Hoy" : faltaPara(dias)}</p>
            </div>
          </div>
          <ul className="rolagem-sistema max-h-[50vh] overflow-y-auto">
            {eventos.filter((e) => e.fecha === fecha).map((e) => <li key={e.id}><FilaDeEvento evento={e} onAbrir={onAbrir} /></li>)}
          </ul>
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <LoadingButton variant="secondary" onClick={onClose} className="py-2.5">Cerrar</LoadingButton>
            <LoadingButton onClick={() => onAgregar(fecha)} className="py-2.5"><Plus className="h-4 w-4" aria-hidden="true" /> Agendar más</LoadingButton>
          </div>
        </div>
      )}
    </Modal>
  );
}
