"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { FormularioAcceso } from "./FormularioAcceso";

// O formulário de dar acesso fica num modal: a lista de alunos ocupa a tela, que é o que se procura no dia a dia
export function BotonDarAcceso({ cursos, hoy }: { cursos: { id: string; nome: string }[]; hoy: string }) {
  const [aberto, setAberto] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setAberto(true)}
        className="btn-capa inline-flex shrink-0 items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold text-white"
        style={{ backgroundColor: "var(--accent)" }}
      >
        <Plus className="h-4 w-4" aria-hidden="true" /> Dar acceso
      </button>

      <Modal open={aberto} onClose={() => setAberto(false)} label="Dar acceso" panelClassName="p-5" panelStyle={{ maxHeight: "90dvh", overflowY: "auto" }}>
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>Dar acceso</h2>
            <p className="mt-0.5 text-xs" style={{ color: "var(--text-muted)" }}>Si todavía no tiene cuenta, recibe una invitación.</p>
          </div>
          <button type="button" onClick={() => setAberto(false)} aria-label="Cerrar" style={{ color: "var(--text-muted)" }}>
            <X className="h-5 w-5" />
          </button>
        </div>
        {/* Monta de novo a cada abertura: começa limpo */}
        {aberto && <FormularioAcceso cursos={cursos} hoy={hoy} />}
      </Modal>
    </>
  );
}
