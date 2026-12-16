"use client";

import { useRef } from "react";

interface Props {
  topicos: { id: string; rotulo: string; descricao: string }[];
  classe: string;
  estilo: React.CSSProperties;
}

// Resumo e tema do formulário de novedad: ao escolher o tema, a descrição curta dele entra no resumo (que é o
// texto da notificação). O que o admin escreveu à mão nunca é trocado
export function CamposTemaNovedad({ topicos, classe, estilo }: Props) {
  const resumen = useRef<HTMLTextAreaElement>(null);
  const preenchido = useRef("");

  function escolherTema(id: string) {
    const campo = resumen.current;
    if (!campo || (campo.value && campo.value !== preenchido.current)) return;
    preenchido.current = topicos.find((t) => t.id === id)?.descricao ?? "";
    campo.value = preenchido.current;
  }

  return (
    <>
      <label className="flex flex-col gap-1.5 text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
        Resumen (opcional)
        <textarea ref={resumen} name="resumen" rows={3} maxLength={300} placeholder="Una o dos frases sobre lo que cambió." className={classe} style={estilo} />
      </label>

      <label className="flex flex-col gap-1.5 text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
        Tema al que lleva (opcional)
        <select name="topico_id" defaultValue="" onChange={(e) => escolherTema(e.target.value)} className={classe} style={estilo}>
          <option value="">Sin tema (solo informativo)</option>
          {topicos.map((t) => <option key={t.id} value={t.id}>{t.rotulo}</option>)}
        </select>
        <span className="font-normal" style={{ color: "var(--text-muted)" }}>
          Al elegir un tema, su descripción corta completa el resumen. Al hacer clic, el alumno va a la sección del tipo elegido (video, atlas, atlas 3D, cuestionario…).
        </span>
      </label>
    </>
  );
}
