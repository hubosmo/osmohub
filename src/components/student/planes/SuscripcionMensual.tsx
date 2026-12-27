"use client";

import { useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { RefreshCw } from "lucide-react";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { Modal } from "@/components/ui/Modal";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { cancelarSuscripcion } from "@/lib/actions/suscripciones";
import { enPesos } from "@/lib/planes";

interface Props {
  materias: string[];
  valor: number;
  pausada: boolean;
  // Até quando o acesso vale com o que já foi pago (texto pronto), se houver
  hasta: string | null;
}

// O débito automático vigente, com o botão de baixa: cancela na hora, sem perguntar o motivo nem pedir contato
export function SuscripcionMensual({ materias, valor, pausada, hasta }: Props) {
  const [aberto, setAberto] = useState(false);
  const [usado, setUsado] = useState(false);
  const [erro, setErro] = useState("");
  const [cancelando, startTransition] = useTransition();

  function fechar() {
    if (cancelando) return;
    setAberto(false);
    setErro("");
  }

  function cancelar() {
    setErro("");
    startTransition(async () => {
      const r = await cancelarSuscripcion().catch(() => ({ erro: "No pudimos cancelar ahora. Intenta nuevamente." }));
      if (r.erro) return setErro(r.erro);
      setAberto(false);
    });
  }

  return (
    <div className="entra flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center" style={{ ...VIDRO_FOSCO, borderColor: "color-mix(in srgb, var(--accent) 45%, var(--border))" }}>
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: "color-mix(in srgb, var(--accent) 15%, transparent)" }}>
        <RefreshCw className="h-6 w-6 text-[var(--accent)]" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>Débito automático mensual · {enPesos(valor)} por mes</p>
        <p className="text-xs" style={{ color: "var(--text-secondary)" }}>{materias.join(" y ")}{pausada ? " · Pausada en Mercado Pago" : ""}</p>
      </div>
      <button type="button" onClick={() => { setUsado(true); setAberto(true); }} data-som="clique" className="self-start rounded-full border px-4 py-2 text-xs font-semibold sm:self-center" style={{ borderColor: "var(--border)", color: "var(--text-secondary)" }}>
        Cancelar suscripción
      </button>

      {usado && createPortal(
        <Modal open={aberto} onClose={fechar} label="Cancelar suscripción">
          <div className="flex flex-col gap-4 p-5">
            <h2 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>¿Cancelar el débito automático?</h2>
            <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              No se harán más cobros. {hasta ? `Tu acceso sigue hasta el ${hasta}, lo que ya pagaste.` : "Tu acceso sigue hasta el final del mes que ya pagaste."} Puedes volver a suscribirte cuando quieras.
            </p>
            {erro && <p role="alert" className="text-xs" style={{ color: "var(--error)" }}>{erro}</p>}
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <LoadingButton variant="secondary" disabled={cancelando} onClick={fechar} className="py-2.5">Volver</LoadingButton>
              <LoadingButton loading={cancelando} loadingText="Cancelando…" onClick={cancelar} className="bg-[var(--error)] py-2.5">Cancelar suscripción</LoadingButton>
            </div>
          </div>
        </Modal>,
        document.body,
      )}
    </div>
  );
}
