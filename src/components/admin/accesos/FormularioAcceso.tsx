"use client";

import { useState, useTransition } from "react";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { Pildora } from "@/components/ui/Pildora";
import { darAcceso, type RespuestaAcceso } from "@/lib/actions/content-accesos";
import { PLAZOS, type Plazo } from "@/lib/accesos";
import { nomeDoNivel } from "@/lib/brand";

export const CAMPO = "w-full rounded-lg px-3 py-2 text-sm outline-none";
export const ESTILO_CAMPO = { backgroundColor: "var(--bg-base)", border: "1px solid var(--border)", color: "var(--text-primary)" } as const;

export function FormularioAcceso({ cursos, hoy }: { cursos: { id: string; nome: string }[]; hoy: string }) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [elegidos, setElegidos] = useState<string[]>([]);
  const [plazo, setPlazo] = useState<Plazo>("12");
  const [fecha, setFecha] = useState("");
  const [respuesta, setRespuesta] = useState<RespuestaAcceso | null>(null);
  const [enviando, iniciar] = useTransition();

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    iniciar(async () => {
      const r = await darAcceso({ nome, email, cursoIds: elegidos, plazo, fecha }).catch(() => ({ ok: false, mensaje: "No se pudo guardar. Intenta de nuevo." }));
      setRespuesta(r);
      if (r.ok) { setNome(""); setEmail(""); }
    });
  }

  return (
    <form onSubmit={enviar} className="mb-6 flex flex-col gap-4 rounded-xl p-4 md:mb-8 md:p-5" style={{ border: "1px solid var(--border)", backgroundColor: "var(--bg-surface)" }}>
      <label className="flex flex-col gap-1.5 text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
        Nombre del alumno (opcional)
        <input type="text" value={nome} onChange={(e) => setNome(e.target.value)} maxLength={60} placeholder="Nombre y apellido" autoComplete="off" className={CAMPO} style={ESTILO_CAMPO} />
      </label>

      <label className="flex flex-col gap-1.5 text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
        Correo del alumno
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="alumno@correo.com" autoComplete="off" className={CAMPO} style={ESTILO_CAMPO} />
      </label>

      <fieldset className="flex flex-wrap items-center gap-2">
        <legend className="mb-1.5 text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>{nomeDoNivel("curso", { plural: true })}</legend>
        {cursos.map((c) => (
          <Pildora key={c.id} activa={elegidos.includes(c.id)} onClick={() => setElegidos((atual) => (atual.includes(c.id) ? atual.filter((x) => x !== c.id) : [...atual, c.id]))}>
            {c.nome}
          </Pildora>
        ))}
      </fieldset>

      <fieldset className="flex flex-wrap items-center gap-2">
        <legend className="mb-1.5 text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>Vence en</legend>
        {PLAZOS.map((p) => <Pildora key={p.id} activa={plazo === p.id} onClick={() => setPlazo(p.id)}>{p.label}</Pildora>)}
        <Pildora activa={plazo === "fecha"} onClick={() => setPlazo("fecha")}>Elegir fecha</Pildora>
        {plazo === "fecha" && (
          <input type="date" required min={hoy} value={fecha} onChange={(e) => setFecha(e.target.value)} aria-label="Fecha de vencimiento" className={`${CAMPO} max-w-44`} style={ESTILO_CAMPO} />
        )}
      </fieldset>

      <div className="flex flex-wrap items-center gap-3">
        <LoadingButton type="submit" loading={enviando} loadingText="Guardando…" className="w-full px-5 py-2.5 sm:w-auto">Dar acceso</LoadingButton>
        {respuesta && <p role="status" className="text-sm" style={{ color: respuesta.ok ? "var(--success)" : "var(--error)" }}>{respuesta.mensaje}</p>}
      </div>
    </form>
  );
}
