"use client";

import { useState, useTransition } from "react";
import { toggleTopicoSection } from "@/lib/actions/content-structure";
import { PildoraVisibilidad } from "@/components/admin/PildoraVisibilidad";

type Section = "video_ativo" | "artigo_ativo" | "atlas_ativo" | "tabelas_ativo";

interface Props {
  topicoId: string;
  section: Section;
  initialValue: boolean;
  hasContent: boolean;
}

export function SectionToggle({ topicoId, section, initialValue, hasContent }: Props) {
  const [isActive, setIsActive] = useState(initialValue);
  const [isPending, startTransition] = useTransition();

  function toggle() {
    if (!hasContent) return;
    const next = !isActive;
    setIsActive(next);
    startTransition(() => toggleTopicoSection(topicoId, section, next));
  }

  const enabled = hasContent;

  return (
    <PildoraVisibilidad
      visible={isActive}
      pendiente={isPending}
      deshabilitado={!enabled}
      title={!enabled ? "Agrega contenido para activar esta sección" : isActive ? "Visible para el alumno — clic para ocultar" : "Oculto para el alumno — clic para activar"}
      onClick={toggle}
      className="ml-auto"
    />
  );
}
