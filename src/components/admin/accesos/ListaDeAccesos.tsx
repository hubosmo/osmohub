"use client";

import { useState, useTransition } from "react";
import { CalendarClock, KeyRound, Mail, Trash2 } from "lucide-react";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Dica } from "@/components/ui/Dica";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { Modal } from "@/components/ui/Modal";
import { CAMPO, ESTILO_CAMPO } from "./FormularioAcceso";
import { cambiarVencimiento, quitarAcceso, reenviarInvitacion, type RespuestaAcceso } from "@/lib/actions/content-accesos";

export type FilaAcceso = { id: string; email: string; nome: string | null; curso: string; vence: string; venceDia: string; vencido: boolean; temConta: boolean };

const BOTAO = "btn-capa flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg";
const FALLA: RespuestaAcceso = { ok: false, mensaje: "No se pudo completar. Intenta de nuevo." };

function Etiqueta({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <span className="whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ color, backgroundColor: `color-mix(in srgb, ${color} 14%, transparent)` }}>
      {children}
    </span>
  );
}

export function ListaDeAccesos({ accesos, hoy }: { accesos: FilaAcceso[]; hoy: string }) {
  const [busca, setBusca] = useState("");
  const [editando, setEditando] = useState<FilaAcceso | null>(null);
  const [fecha, setFecha] = useState("");
  const [quitando, setQuitando] = useState<FilaAcceso | null>(null);
  const [respuesta, setRespuesta] = useState<RespuestaAcceso | null>(null);
  const [ocupado, iniciar] = useTransition();

  const termo = busca.trim().toLowerCase();
  const visibles = accesos.filter((a) => a.email.includes(termo) || a.nome?.toLowerCase().includes(termo));

  function ejecutar(accion: () => Promise<RespuestaAcceso>, despues?: () => void) {
    iniciar(async () => {
      setRespuesta(await accion().catch(() => FALLA));
      despues?.();
    });
  }

  if (accesos.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl p-12 text-center" style={{ border: "1px dashed var(--border)", backgroundColor: "var(--bg-surface)" }}>
        <KeyRound className="h-10 w-10" style={{ color: "var(--text-muted)", opacity: 0.4 }} />
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>Aún no diste acceso a ningún alumno.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por nombre o correo…" aria-label="Buscar por nombre o correo" className={`${CAMPO} w-full sm:max-w-xs`} style={ESTILO_CAMPO} />
        {respuesta && <p role="status" className="text-sm" style={{ color: respuesta.ok ? "var(--success)" : "var(--error)" }}>{respuesta.mensaje}</p>}
      </div>

      {visibles.map((a) => (
        <div key={a.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl px-4 py-3" style={{ border: "1px solid var(--border)", backgroundColor: "var(--bg-surface)" }}>
          <div className="min-w-0 flex-1 basis-56">
            <p className="truncate text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{a.nome ?? a.email}</p>
            {a.nome && <p className="truncate text-xs" style={{ color: "var(--text-muted)" }}>{a.email}</p>}
            <p className="truncate text-xs" style={{ color: "var(--text-muted)" }}>{a.curso} · vence el {a.vence}</p>
          </div>
          {a.vencido ? <Etiqueta color="var(--error)">Vencido</Etiqueta> : a.temConta ? <Etiqueta color="var(--success)">Con cuenta</Etiqueta> : <Etiqueta color="var(--text-secondary)">Sin cuenta todavía</Etiqueta>}
          <div className="flex items-center gap-1">
            {!a.temConta && (
              <Dica texto="Reenviar invitación">
                <button type="button" disabled={ocupado} onClick={() => ejecutar(() => reenviarInvitacion(a.id))} aria-label={`Reenviar invitación a ${a.email}`} className={BOTAO} style={{ color: "var(--text-secondary)" }}>
                  <Mail className="h-4 w-4" />
                </button>
              </Dica>
            )}
            <Dica texto="Cambiar vencimiento">
              <button type="button" onClick={() => { setEditando(a); setFecha(a.venceDia < hoy ? hoy : a.venceDia); }} aria-label={`Cambiar vencimiento de ${a.email}`} className={BOTAO} style={{ color: "var(--text-secondary)" }}>
                <CalendarClock className="h-4 w-4" />
              </button>
            </Dica>
            <Dica texto="Quitar acceso">
              <button type="button" onClick={() => setQuitando(a)} aria-label={`Quitar acceso de ${a.email}`} className={BOTAO} style={{ color: "var(--error)" }}>
                <Trash2 className="h-4 w-4" />
              </button>
            </Dica>
          </div>
        </div>
      ))}
      {visibles.length === 0 && <p className="py-6 text-center text-sm" style={{ color: "var(--text-muted)" }}>Ningún alumno coincide.</p>}

      <Modal open={editando !== null} onClose={() => setEditando(null)} label="Cambiar vencimiento" maxWidth="max-w-xs" panelClassName="p-5 flex flex-col gap-4">
        {editando && (
          <>
            <p className="text-sm font-semibold break-words" style={{ color: "var(--text-primary)" }}>{editando.email} · {editando.curso}</p>
            <input type="date" min={hoy} value={fecha} onChange={(e) => setFecha(e.target.value)} aria-label="Nueva fecha de vencimiento" className={CAMPO} style={ESTILO_CAMPO} />
            <LoadingButton loading={ocupado} loadingText="Guardando…" onClick={() => ejecutar(() => cambiarVencimiento(editando.id, fecha), () => setEditando(null))}>Guardar</LoadingButton>
          </>
        )}
      </Modal>

      <ConfirmModal
        open={quitando !== null}
        message={quitando ? `¿Quitar el acceso de ${quitando.email} a ${quitando.curso}?` : ""}
        isPending={ocupado}
        onCancel={() => setQuitando(null)}
        onConfirm={() => quitando && ejecutar(async () => { await quitarAcceso(quitando.id); return { ok: true, mensaje: "Acceso quitado." }; }, () => setQuitando(null))}
      />
    </div>
  );
}
