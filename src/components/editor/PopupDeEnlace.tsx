"use client";

import Link from "next/link";
import { createPortal } from "react-dom";
import { BookOpen, ArrowUpRight, X } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import type { TemaEnlazado, TermoDefinido } from "@/lib/artigo-enlaces";

export type EnlaceAberto = { tipo: "tema"; tema: TemaEnlazado } | { tipo: "definicion"; termo: TermoDefinido };

// O que o aluno vê ao tocar num termo marcado. No celular sobe de baixo, ao alcance do polegar. Para tema, mostra
// para onde vai antes de sair: um toque sem querer não tira o aluno do lugar em que estava lendo
export function PopupDeEnlace({ enlace, onFechar }: { enlace: EnlaceAberto; onFechar: () => void }) {
  const titulo = enlace.tipo === "tema" ? enlace.tema.titulo : enlace.termo.termo;
  return createPortal(
    <Modal open onClose={onFechar} label={titulo} maxWidth="max-w-md" zIndex={60} containerClassName="items-end p-0 sm:items-center sm:p-4" panelClassName="max-h-[80dvh] overflow-y-auto rounded-b-none sm:rounded-2xl">
      <div className="flex flex-col gap-3 p-5 text-left">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--text-muted)" }}>
              {enlace.tipo === "tema" ? <ArrowUpRight size={14} aria-hidden="true" /> : <BookOpen size={14} aria-hidden="true" />}
              {enlace.tipo === "tema" ? "Tema relacionado" : "Definición"}
            </p>
            <h3 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>{titulo}</h3>
          </div>
          <button type="button" onClick={onFechar} aria-label="Cerrar" className="cursor-pointer rounded-full p-2" style={{ color: "var(--text-secondary)" }}><X size={18} /></button>
        </div>
        {enlace.tipo === "definicion" ? (
          <p className="whitespace-pre-line text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>{enlace.termo.definicao}</p>
        ) : (
          <>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>{enlace.tema.contexto}</p>
            <Link href={enlace.tema.caminho} className="btn-capa self-start rounded-full px-5 py-2.5 text-sm font-bold text-white" style={{ backgroundColor: "var(--accent)" }}>Ir al tema</Link>
          </>
        )}
      </div>
    </Modal>,
    document.body,
  );
}
