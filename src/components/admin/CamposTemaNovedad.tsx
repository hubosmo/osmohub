"use client";

import { useRef } from "react";

interface Props {
  topicos: { id: string; rotulo: string; titulo: string; descricao: string }[];
  classe: string;
  estilo: React.CSSProperties;
}

// Título, resumo e tema do formulário de novedad: ao escolher o tema, o título e a descrição curta dele entram
// nos dois campos (o texto da notificação). O que o admin escreveu à mão nunca é trocado
export function CamposTemaNovedad({ topicos, classe, estilo }: Props) {
  const titulo = useRef<HTMLInputElement>(null);
  const resumen = useRef<HTMLTextAreaElement>(null);
  const preenchido = useRef({ titulo: "", resumen: "" });

  function completar(campo: HTMLInputElement | HTMLTextAreaElement | null, chave: "titulo" | "resumen", valor: string) {
    if (!campo || (campo.value && campo.value !== preenchido.current[chave])) return;
    preenchido.current[chave] = valor;
    campo.value = valor;
  }

  function escolherTema(id: string) {
    const tema = topicos.find((t) => t.id === id);
    completar(titulo.current, "titulo", tema?.titulo ?? "");
    completar(resumen.current, "resumen", tema?.descricao ?? "");
  }

  return (
    <>
      <label className="flex flex-col gap-1.5 text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
        Título
        <input ref={titulo} name="titulo" required maxLength={120} placeholder="Nuevo video: Neuronas" className={classe} style={estilo} />
      </label>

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
          Al elegir un tema, su título y su descripción corta completan los campos. Al hacer clic, el alumno va a la sección del tipo elegido (video, atlas, atlas 3D, cuestionario…).
        </span>
      </label>
    </>
  );
}
