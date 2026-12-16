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
import { PopupDeEnlace, type EnlaceAberto } from "./PopupDeEnlace";

type Props = {
  content: JSONContent;
  temas?: Record<string, TemaEnlazado>;
  termos?: Record<string, TermoDefinido>;
};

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

export function ArtigoRenderer({ content, temas = {}, termos = {} }: Props) {
  const [aberto, setAberto] = useState<EnlaceAberto | null>(null);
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
    const tema = temas[alvo.dataset.tema ?? ""];
    const termo = termos[alvo.dataset.termo ?? ""];
    if (tema) setAberto({ tipo: "tema", tema });
    else if (termo) setAberto({ tipo: "definicion", termo });
  }

  return (
    <div ref={containerRef} className="artigo-content" onClick={abrirEnlace} onKeyDown={abrirEnlace}>
      <EditorContent editor={editor} />
      {aberto && <PopupDeEnlace enlace={aberto} onFechar={() => setAberto(null)} />}
    </div>
  );
}
