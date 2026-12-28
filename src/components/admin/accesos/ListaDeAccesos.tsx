"use client";

import { useState, useTransition } from "react";
import { CalendarClock, Mail, Trash2 } from "lucide-react";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Dica } from "@/components/ui/Dica";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { Modal } from "@/components/ui/Modal";
import { CAMPO, ESTILO_CAMPO } from "./FormularioAcceso";
import { cambiarVencimiento, quitarAcceso, reenviarInvitacion, type RespuestaAcceso } from "@/lib/actions/content-accesos";
import type { AlunoAcceso, MateriaDoAluno } from "@/lib/db/accesos-lista";

type Alvo = { aluno: AlunoAcceso; materia: MateriaDoAluno };

const BOTAO = "btn-capa flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg";
const FALLA: RespuestaAcceso = { ok: false, mensaje: "No se pudo completar. Intenta de nuevo." };

function Etiqueta({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <span className="whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ color, backgroundColor: `color-mix(in srgb, ${color} 14%, transparent)` }}>
      {children}
    </span>
  );
}

function Situacao({ m }: { m: MateriaDoAluno }) {
  if (m.vencido) return <span style={{ color: "var(--error)" }}>Venció el {m.vence}</span>;
  if (!m.debito && m.dias <= 30) return <span style={{ color: "var(--warning)" }}>Vence en {m.dias <= 1 ? "1 día" : `${m.dias} días`} · {m.vence}</span>;
  return <span>Vence el {m.vence}</span>;
}

// Um cartão por aluno: nome, e-mail e conta em cima; embaixo cada matéria com vencimento, origem e ações
export function ListaDeAccesos({ alunos, hoy }: { alunos: AlunoAcceso[]; hoy: string }) {
  const [editando, setEditando] = useState<Alvo | null>(null);
  const [fecha, setFecha] = useState("");
  const [quitando, setQuitando] = useState<Alvo | null>(null);
  const [respuesta, setRespuesta] = useState<RespuestaAcceso | null>(null);
  const [ocupado, iniciar] = useTransition();

  function ejecutar(accion: () => Promise<RespuestaAcceso>, despues?: () => void) {
    iniciar(async () => {
      setRespuesta(await accion().catch(() => FALLA));
      despues?.();
    });
  }

  return (
    <div className="flex flex-col gap-2">
      {respuesta && <p role="status" className="text-sm" style={{ color: respuesta.ok ? "var(--success)" : "var(--error)" }}>{respuesta.mensaje}</p>}

      {alunos.map((aluno) => (
        <article key={aluno.email} className="flex flex-col gap-2 rounded-xl px-4 py-3" style={{ border: "1px solid var(--border)", backgroundColor: "var(--bg-surface)" }}>
          <header className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{aluno.nome ?? aluno.email}</p>
              {aluno.nome && <p className="truncate text-xs" style={{ color: "var(--text-muted)" }}>{aluno.email}</p>}
            </div>
            {!aluno.temConta && (
              <div className="flex shrink-0 items-center gap-1">
                <Etiqueta color="var(--text-secondary)">Sin cuenta</Etiqueta>
                <Dica texto="Reenviar invitación">
                  <button type="button" disabled={ocupado} onClick={() => ejecutar(() => reenviarInvitacion(aluno.materias[0].id))} aria-label={`Reenviar invitación a ${aluno.email}`} className={BOTAO} style={{ color: "var(--text-secondary)" }}>
                    <Mail className="h-4 w-4" />
                  </button>
                </Dica>
              </div>
            )}
          </header>

          <ul className="flex flex-col divide-y" style={{ borderTop: "1px solid var(--border)", borderColor: "var(--border)" }}>
            {aluno.materias.map((m) => (
              <li key={m.id} className="flex items-center gap-2 py-2" style={{ borderColor: "var(--border)" }}>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm" style={{ color: m.vencido ? "var(--text-muted)" : "var(--text-primary)" }}>{m.curso}</p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs" style={{ color: "var(--text-muted)" }}>
                    <Situacao m={m} />
                    {m.debito ? <Etiqueta color="var(--success)">Débito automático</Etiqueta> : m.origem === "pago" ? <Etiqueta color="var(--accent)">Pago</Etiqueta> : <Etiqueta color="var(--text-secondary)">Manual</Etiqueta>}
                  </div>
                </div>
                <Dica texto="Cambiar vencimiento">
                  <button type="button" onClick={() => { setEditando({ aluno, materia: m }); setFecha(m.venceDia < hoy ? hoy : m.venceDia); }} aria-label={`Cambiar vencimiento de ${m.curso} de ${aluno.email}`} className={BOTAO} style={{ color: "var(--text-secondary)" }}>
                    <CalendarClock className="h-4 w-4" />
                  </button>
                </Dica>
                <Dica texto="Quitar acceso">
                  <button type="button" onClick={() => setQuitando({ aluno, materia: m })} aria-label={`Quitar acceso a ${m.curso} de ${aluno.email}`} className={BOTAO} style={{ color: "var(--error)" }}>
                    <Trash2 className="h-4 w-4" />
                  </button>
                </Dica>
              </li>
            ))}
          </ul>
        </article>
      ))}

      <Modal open={editando !== null} onClose={() => setEditando(null)} label="Cambiar vencimiento" maxWidth="max-w-xs" panelClassName="p-5 flex flex-col gap-4">
        {editando && (
          <>
            <p className="text-sm font-semibold break-words" style={{ color: "var(--text-primary)" }}>{editando.aluno.nome ?? editando.aluno.email} · {editando.materia.curso}</p>
            <input type="date" min={hoy} value={fecha} onChange={(e) => setFecha(e.target.value)} aria-label="Nueva fecha de vencimiento" className={CAMPO} style={ESTILO_CAMPO} />
            <LoadingButton loading={ocupado} loadingText="Guardando…" onClick={() => ejecutar(() => cambiarVencimiento(editando.materia.id, fecha), () => setEditando(null))}>Guardar</LoadingButton>
          </>
        )}
      </Modal>

      <ConfirmModal
        open={quitando !== null}
        message={
          quitando
            ? `¿Quitar el acceso de ${quitando.aluno.nome ?? quitando.aluno.email} a ${quitando.materia.curso}?${quitando.materia.debito ? " El débito automático sigue activo: el próximo cobro devolverá el acceso." : ""}`
            : ""
        }
        isPending={ocupado}
        onCancel={() => setQuitando(null)}
        onConfirm={() => quitando && ejecutar(async () => { await quitarAcceso(quitando.materia.id); return { ok: true, mensaje: "Acceso quitado." }; }, () => setQuitando(null))}
      />
    </div>
  );
}
