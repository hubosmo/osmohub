"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { sanitizarHtml } from "@/lib/sanitizar-html";

type Props = {
  // Conteúdo expandido: HTML (legendas do editor) ou elementos React (ex.: pontos do modelo 3D).
  // Sem nenhum dos dois, a barra aparece só com o título, sem expandir.
  html?: string;
  children?: ReactNode;
  title?: string;
  meta?: string;
};

function extractTitle(html: string): { title: string; tag: "heading" | "para" | "none" } {
  const headingMatch = html.match(/<h[34][^>]*>(.*?)<\/h[34]>/i);
  if (headingMatch) {
    return { title: headingMatch[1].replace(/<[^>]+>/g, "").trim(), tag: "heading" };
  }
  const paraMatch = html.match(/<p[^>]*>(.*?)<\/p>/i);
  if (paraMatch) {
    const text = paraMatch[1].replace(/<[^>]+>/g, "").trim();
    return { title: text.length > 60 ? text.slice(0, 60).trimEnd() + "…" : text, tag: "para" };
  }
  return { title: "Leyenda", tag: "none" };
}

export function CollapsibleCaption({ html = "", children, title: titleProp, meta }: Props) {
  const [open, setOpen] = useState(false);
  const { title: extractedTitle, tag } = extractTitle(html);
  const title = titleProp ?? extractedTitle;
  // Remove do corpo o mesmo elemento que virou título para não duplicar
  const bodyHtml = tag === "heading"
    ? html.replace(/<h[34][^>]*>.*?<\/h[34]>/i, "")
    : tag === "para" && !titleProp
      ? html.replace(/<p[^>]*>.*?<\/p>/i, "")
      : html;

  // Sem conteúdo para expandir: só a barra com o título (mesmo visual, sem botão)
  if (!html && children == null) {
    return (
      <div className="flex items-center gap-2 px-5 py-2.5" style={{ borderTop: "1px solid var(--border)", backgroundColor: "var(--bg-elevated)" }}>
        <span className="flex-1 min-w-0 truncate text-xs font-medium" style={{ color: "var(--text-secondary)" }}>{title}</span>
        {meta && <span className="text-xs shrink-0 tabular-nums" style={{ color: "var(--text-muted)" }}>{meta}</span>}
      </div>
    );
  }

  return (
    <div style={{ borderTop: "1px solid var(--border)", backgroundColor: "var(--bg-elevated)" }}>
      {/* Toggle bar */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-5 py-2.5 transition-colors"
        style={{ color: open ? "var(--text-primary)" : "var(--text-secondary)" }}
      >
        <span className="flex items-center gap-2 flex-1 min-w-0">
          <span className="text-xs font-medium text-left leading-snug truncate">{title}</span>
          {meta && <span className="text-xs shrink-0 tabular-nums" style={{ color: "var(--text-muted)" }}>{meta}</span>}
        </span>
        {open
          ? <ChevronUp className="h-3.5 w-3.5 shrink-0 ml-3" style={{ color: "var(--text-muted)" }} />
          : <ChevronDown className="h-3.5 w-3.5 shrink-0 ml-3" style={{ color: "var(--text-muted)" }} />
        }
      </button>

      {/* Content */}
      {open && (children != null ? (
        <div
          className="px-5 pb-4 pt-3 text-xs leading-relaxed border-t"
          style={{ color: "var(--text-secondary)", borderColor: "var(--border)" }}
        >
          {children}
        </div>
      ) : (
        <div
          className="rich-content px-5 pb-4 text-xs leading-relaxed border-t"
          style={{ color: "var(--text-secondary)", borderColor: "var(--border)" }}
          dangerouslySetInnerHTML={{ __html: sanitizarHtml(bodyHtml) }}
        />
      ))}
    </div>
  );
}
