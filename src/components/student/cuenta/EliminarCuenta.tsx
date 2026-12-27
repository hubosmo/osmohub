"use client";

import { useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { Trash2 } from "lucide-react";
import { CampoContrasena } from "@/components/student/cuenta/CampoContrasena";
import { ConteudoDaLinha, LINHA } from "@/components/student/cuenta/Linha";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { Modal } from "@/components/ui/Modal";
import { eliminarCuentaAction } from "@/lib/actions/cuenta-excluir";

export function EliminarCuenta({ tienePassword }: { tienePassword: boolean }) {
  const [aberto, setAberto] = useState(false);
  // O portal só existe depois do primeiro toque (no servidor não há `document`)
  const [usado, setUsado] = useState(false);
  const [confirmacion, setConfirmacion] = useState("");
  const [erro, setErro] = useState("");
  const [eliminando, startTransition] = useTransition();
  const listo = tienePassword ? confirmacion.length > 0 : confirmacion === "ELIMINAR";

  function fechar() {
    if (eliminando) return;
    setAberto(false);
    setConfirmacion("");
    setErro("");
  }

  function eliminar(e: React.FormEvent) {
    e.preventDefault();
    if (eliminando || !listo) return;
    setErro("");
    startTransition(async () => {
      // Dando certo, a action redireciona e não devolve nada
      const r = await eliminarCuentaAction(confirmacion);
      if (r?.error) setErro(r.error);
    });
  }

  return (
    <>
      <button type="button" onClick={() => { setUsado(true); setAberto(true); }} className={LINHA} style={{ color: "var(--text-muted)" }}>
        <ConteudoDaLinha icone={Trash2} fim={<span />}>Eliminar mi cuenta</ConteudoDaLinha>
      </button>
      {/* No <body>: dentro do quadro, o vidro fosco prenderia a janela a ele */}
      {usado && createPortal(
        <Modal open={aberto} onClose={fechar} label="Eliminar mi cuenta">
          <form onSubmit={eliminar} className="flex flex-col gap-4 p-5">
            <h2 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>¿Eliminar tu cuenta?</h2>
            <div className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              <p>Se borrarán para siempre tu perfil y foto, tu progreso, tus cuestionarios, tus carpetas y tu calendario de Mi plan.</p>
              <p className="mt-2">Si tienes un plan, pierdes el acceso y se cancela el débito automático.</p>
              <p className="mt-2 font-semibold" style={{ color: "var(--error)" }}>Esta acción no se puede deshacer.</p>
            </div>
            {tienePassword ? (
              <CampoContrasena id="eliminar-contrasena" rotulo="Escribe tu contraseña actual para confirmar" autoComplete="current-password" valor={confirmacion} onChange={(v) => { setConfirmacion(v); setErro(""); }} />
            ) : (
              <label className="flex flex-col gap-1 text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
                Escribe ELIMINAR para confirmar
                <input value={confirmacion} onChange={(e) => { setConfirmacion(e.target.value); setErro(""); }} autoComplete="off" spellCheck={false} className="rounded-lg border px-3 py-2 text-sm" style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-elevated)", color: "var(--text-primary)" }} />
              </label>
            )}
            {erro && <p role="alert" className="text-xs" style={{ color: "var(--error)" }}>{erro}</p>}
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <LoadingButton variant="secondary" disabled={eliminando} onClick={fechar} className="py-2.5">Cancelar</LoadingButton>
              <LoadingButton type="submit" loading={eliminando} loadingText="Eliminando…" disabled={!listo} className="bg-[var(--error)] py-2.5">Eliminar para siempre</LoadingButton>
            </div>
          </form>
        </Modal>,
      document.body,
      )}
    </>
  );
}
