"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ChevronDown, KeyRound } from "lucide-react";
import { ConteudoDaLinha, COR_LINHA, LINHA } from "@/components/student/cuenta/Linha";
import { CampoContrasena } from "@/components/student/cuenta/CampoContrasena";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { cambiarContrasenaAction, comprobarContrasenaAction } from "@/lib/actions/cuenta-contrasena";

const VAZIO = { actual: "", nueva: "", repetida: "" };

// Situação da senha atual, conferida ao sair do campo
type Atual = { estado: "sin-comprobar" | "comprobando" | "correcta" } | { estado: "error"; mensaje: string };
const SEM_CONFERIR: Atual = { estado: "sin-comprobar" };

function Aviso({ cor, children }: { cor: string; children: string }) {
  return <p role="status" className="text-xs" style={{ color: cor }}>{children}</p>;
}

export function CambiarContrasena() {
  const [aberto, setAberto] = useState(false);
  const [valores, setValores] = useState(VAZIO);
  const [atual, setAtual] = useState<Atual>(SEM_CONFERIR);
  const [erro, setErro] = useState("");
  const [guardando, startTransition] = useTransition();
  // Resposta de uma senha que já foi apagada ou reescrita não vale
  const emConferencia = useRef("");
  const completo = !!(valores.actual && valores.nueva && valores.repetida);
  const naoCoincidem = valores.repetida.length >= valores.nueva.length && !!valores.repetida && valores.repetida !== valores.nueva;

  function cambiar(campo: keyof typeof VAZIO, valor: string) {
    setValores((v) => ({ ...v, [campo]: valor }));
    setErro("");
    if (campo === "actual") { emConferencia.current = ""; setAtual(SEM_CONFERIR); }
  }

  async function comprobar() {
    const senha = valores.actual;
    if (!senha || atual.estado !== "sin-comprobar") return;
    emConferencia.current = senha;
    setAtual({ estado: "comprobando" });
    const r = await comprobarContrasenaAction(senha).catch(() => ({ error: "No pudimos comprobar tu contraseña." }));
    if (emConferencia.current !== senha) return;
    setAtual(r.error ? { estado: "error", mensaje: r.error } : { estado: "correcta" });
  }

  function alternar() {
    setAberto(!aberto);
    setValores(VAZIO);
    setAtual(SEM_CONFERIR);
    setErro("");
    emConferencia.current = "";
  }

  function guardar(e: React.FormEvent) {
    e.preventDefault();
    if (guardando || !completo || naoCoincidem || atual.estado === "error" || atual.estado === "comprobando") return;
    setErro("");
    if (valores.nueva !== valores.repetida) { setErro("Las contraseñas nuevas no coinciden."); return; }
    startTransition(async () => {
      const r = await cambiarContrasenaAction(valores.actual, valores.nueva);
      if (r.error) { setErro(r.error); return; }
      toast.success("¡Contraseña actualizada!");
      alternar();
    });
  }

  return (
    <>
      <button type="button" aria-expanded={aberto} onClick={alternar} className={LINHA} style={COR_LINHA}>
        <ConteudoDaLinha icone={KeyRound} fim={<ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${aberto ? "rotate-180" : ""}`} style={{ color: "var(--text-muted)" }} aria-hidden="true" />}>
          Cambiar contraseña
        </ConteudoDaLinha>
      </button>
      {aberto && (
        <form onSubmit={guardar} className="flex flex-col gap-3 px-2 pb-3 pt-1">
          <CampoContrasena id="actual" rotulo="Contraseña actual" autoComplete="current-password" valor={valores.actual} onChange={(v) => cambiar("actual", v)} onBlur={comprobar}>
            {atual.estado === "comprobando" && <Aviso cor="var(--text-muted)">Comprobando…</Aviso>}
            {atual.estado === "correcta" && <Aviso cor="var(--success)">✓ Contraseña correcta</Aviso>}
            {atual.estado === "error" && <Aviso cor="var(--error)">{atual.mensaje}</Aviso>}
          </CampoContrasena>
          <CampoContrasena id="nueva" rotulo="Nueva contraseña (mín. 6)" autoComplete="new-password" valor={valores.nueva} onChange={(v) => cambiar("nueva", v)} />
          <CampoContrasena id="repetida" rotulo="Repite la nueva contraseña" autoComplete="new-password" valor={valores.repetida} onChange={(v) => cambiar("repetida", v)}>
            {naoCoincidem && <Aviso cor="var(--error)">Las contraseñas no coinciden.</Aviso>}
          </CampoContrasena>
          {erro && <p role="alert" className="text-xs" style={{ color: "var(--error)" }}>{erro}</p>}
          {((completo && !naoCoincidem && atual.estado !== "error") || guardando) && <LoadingButton type="submit" loading={guardando} loadingText="Guardando…" className="py-2.5">Guardar</LoadingButton>}
          <Link href="/recuperar-senha" className="w-fit text-xs font-semibold underline underline-offset-2" style={{ color: "var(--text-muted)" }}>¿Olvidaste tu contraseña actual?</Link>
        </form>
      )}
    </>
  );
}
