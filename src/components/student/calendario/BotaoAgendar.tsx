"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { EventoModal } from "@/components/student/calendario/EventoModal";
import type { Evento } from "@/lib/calendario";
import type { CursoComUps } from "@/lib/db/calendario";

interface Props {
  hoje: string;
  cursos: CursoComUps[];
  evento?: Evento; // parcial já marcado que vai ganhar um plano
  querPlano?: boolean;
  className: string;
  style: CSSProperties;
  children: ReactNode;
}

// Abre o formulário de datas sem sair do painel
export function BotaoAgendar({ hoje, cursos, evento, querPlano, className, style, children }: Props) {
  // `vez` recria o formulário a cada abertura
  const [modal, setModal] = useState({ aberto: false, vez: 0 });
  return (
    <>
      <button type="button" onClick={() => setModal((m) => ({ aberto: true, vez: m.vez + 1 }))} className={className} style={style}>{children}</button>
      {/* No <body>: o vidro fosco do card prenderia o formulário dentro dele */}
      {modal.vez > 0 && createPortal(
        <EventoModal key={modal.vez} aberto={modal.aberto} evento={evento ?? null} fechaInicial={evento?.fecha ?? hoje} hoje={hoje} cursos={cursos} querPlano={querPlano} onClose={() => setModal((m) => ({ ...m, aberto: false }))} />,
        document.body,
      )}
    </>
  );
}
