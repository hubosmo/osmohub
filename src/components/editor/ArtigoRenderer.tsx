"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Highlight from "@tiptap/extension-highlight";
import TextAlign from "@tiptap/extension-text-align";
import type { JSONContent } from "@tiptap/react";
import type { TemaEnlazado, TermoDefinido } from "@/lib/artigo-enlaces";
import { Definicion, TemaLink } from "./marcas-de-enlace";
import { PopupDeEnlace, type ContextoDoArtigo } from "./PopupDeEnlace";
import { useIsMobile } from "@/hooks/useIsMobile";

type Props = {
  content: JSONContent;
  temas?: Record<string, TemaEnlazado>;
  termos?: Record<string, TermoDefinido>;
  contexto?: ContextoDoArtigo;
};

// ordem: os termos do texto, na ordem em que aparecem, anotados ao abrir
type Aberto = { tipo: "tema" | "definicion"; id: string; ordem: string[] };

const extensions = [
  TemaLink,
  Definicion,
  StarterKit,
  Underline,
  Highlight,
  TextAlign.configure({ types: ["heading", "paragraph"] }),
  Link.configure({
    openOnClick: true,
    HTMLAttributes: { target: "_blank", rel: "noopener noreferrer" },
  }),
];

export function ArtigoRenderer({ content, temas = {}, termos = {}, contexto }: Props) {
  const [aberto, setAberto] = useState<Aberto | null>(null);
  const celular = useIsMobile();
  const containerRef = useRef<HTMLDivElement>(null);

  const editor = useEditor({
    extensions,
    content,
    editable: false,
    immediatelyRender: false,
    onUpdate: () => fixInternalLinks(),
    onCreate: () => fixInternalLinks(),
  });

  function fixInternalLinks() {
    const el = containerRef.current;
    if (!el) return;
    el.querySelectorAll<HTMLAnchorElement>("a[href]").forEach((a) => {
      const href = a.getAttribute("href") ?? "";
      if (href.startsWith("/")) {
        a.setAttribute("target", "_self");
        a.removeAttribute("rel");
      }
    });
  }

  useEffect(() => {
    fixInternalLinks();
  });

  // Os termos são marcas do editor, não elementos do React: o toque é ouvido no bloco inteiro
  function abrirEnlace(e: MouseEvent | KeyboardEvent) {
    const alvo = (e.target as HTMLElement).closest<HTMLElement>("[data-tema], [data-termo]");
    if (!alvo) return;
    if ("key" in e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
    }
    const { tema = "", termo = "" } = alvo.dataset;
    if (temas[tema]) setAberto({ tipo: "tema", id: tema, ordem: [] });
    else if (termos[termo]) {
      const marcados = containerRef.current?.querySelectorAll<HTMLElement>("[data-termo]") ?? [];
      const ordem = [...new Set([...marcados].map((el) => el.dataset.termo ?? ""))].filter((id) => termos[id]);
      setAberto({ tipo: "definicion", id: termo, ordem });
    }
  }

  // Os elementos são procurados na hora: o editor pode redesenhar o texto e trocar os nós
  const seletor = aberto ? `[data-${aberto.tipo === "tema" ? "tema" : "termo"}="${aberto.id}"]` : "";
  const ancora = () => containerRef.current?.querySelector<HTMLElement>(seletor) ?? null;

  // Passa de um termo a outro sem fechar, levando o texto junto
  function irParaTermo(id: string) {
    setAberto((atual) => (atual ? { ...atual, id } : atual));
    containerRef.current?.querySelector(`[data-termo="${id}"]`)?.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  const posicao = aberto ? aberto.ordem.indexOf(aberto.id) : -1;
  const anterior = aberto?.ordem[posicao - 1];
  const proximo = aberto?.ordem[posicao + 1];

  return (
    <div ref={containerRef} className="artigo-content" onClick={abrirEnlace} onKeyDown={abrirEnlace}>
      <EditorContent editor={editor} />
      {aberto && (
        <>
          {/* A palavra aberta fica acesa. Por CSS: mexer no elemento faria o editor redesenhar o texto */}
          <style>{`.artigo-content ${seletor} { background-color: color-mix(in srgb, var(--accent) 35%, transparent); }`}</style>
          <PopupDeEnlace
            enlace={aberto.tipo === "tema" ? { tipo: "tema", tema: temas[aberto.id] } : { tipo: "definicion", termo: termos[aberto.id] }}
            celular={celular}
            ancora={ancora}
            contexto={contexto}
            navegacao={aberto.ordem.length > 1
              ? { posicao: posicao + 1, total: aberto.ordem.length, anterior: anterior ? () => irParaTermo(anterior) : undefined, proximo: proximo ? () => irParaTermo(proximo) : undefined }
              : undefined}
            onFechar={() => setAberto(null)}
          />
        </>
      )}
    </div>
  );
}
