"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronRight } from "lucide-react";

interface Section {
  id: string;
  label: string;
  icon: React.ReactNode;
  done?: boolean;
}

interface Props {
  sections: Section[];
}

export function TopicSidebarNav({ sections }: Props) {
  const [activeId, setActiveId] = useState<string>("");
  const programmingScrollRef = useRef(false);
  const suppressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const allIds = [...sections.map(s => s.id), "continua"];

    function updateActive() {
      if (programmingScrollRef.current) return;
      const threshold = Math.max(100, window.innerHeight * 0.5);
      let currentId = "";
      for (const id of allIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= threshold) {
          currentId = id;
        }
      }
      setActiveId(currentId || (allIds[0] ?? ""));
    }

    window.addEventListener("scroll", updateActive, { passive: true });
    updateActive();
    return () => window.removeEventListener("scroll", updateActive);
  }, [sections]);

  const isActive = (id: string) => activeId === id;

  const listaRef = useRef<HTMLDivElement>(null);
  const destaqueRef = useRef<HTMLSpanElement>(null);

  // Escreve direto no DOM: a posição vem do botão ativo e a transição faz o destaque deslizar
  useEffect(() => {
    const lista = listaRef.current;
    const destaque = destaqueRef.current;
    if (!lista || !destaque) return;

    function posicionar() {
      const botao = lista?.querySelector<HTMLElement>('[aria-current="true"]');
      if (!destaque) return;
      destaque.style.opacity = botao ? "1" : "0";
      if (!botao) return;
      destaque.style.translate = `0 ${botao.offsetTop}px`;
      destaque.style.height = `${botao.offsetHeight}px`;
    }

    posicionar();
    const tamanho = new ResizeObserver(posicionar);
    tamanho.observe(lista);
    return () => tamanho.disconnect();
  }, [activeId]);

  function scrollTo(id: string) {
    // Lock scroll-event updates for the duration of the smooth scroll
    // so the optimistic highlight doesn't flicker mid-animation.
    programmingScrollRef.current = true;
    if (suppressTimerRef.current) clearTimeout(suppressTimerRef.current);
    suppressTimerRef.current = setTimeout(() => {
      programmingScrollRef.current = false;
    }, 700);

    setActiveId(id);
    const el = document.getElementById(id);
    if (!el) return;
    const top = window.scrollY + el.getBoundingClientRect().top - 64;
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    window.history.replaceState(null, "", `#${id}`);
  }

  return (
    <div ref={listaRef} className="relative flex flex-col gap-0.5">
      <span
        ref={destaqueRef}
        aria-hidden="true"
        className="canto-pilula pointer-events-none absolute inset-x-0 top-0 rounded-md opacity-0 motion-safe:transition-[translate,height,opacity] motion-safe:duration-300"
        style={{ backgroundColor: "color-mix(in srgb, var(--accent) 10%, transparent)" }}
      />

      {sections.map((s) => (
        <button
          key={s.id}
          type="button"
          onClick={() => scrollTo(s.id)}
          aria-current={isActive(s.id)}
          className={`canto-pilula relative flex items-center gap-2 text-sm py-2 px-2 rounded-md transition-colors text-left w-full ${isActive(s.id) ? "" : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"}`}
          style={{
            ...(isActive(s.id) ? { color: "var(--accent)" } : {}),
            fontWeight: isActive(s.id) ? 600 : 400,
          }}
        >
          <span className="shrink-0" style={{ color: isActive(s.id) ? "var(--accent)" : "var(--text-muted)" }}>
            {s.icon}
          </span>
          <span className="min-w-0 truncate">{s.label}</span>
          {s.done && <Check className="h-3.5 w-3.5 ml-auto shrink-0" style={{ color: "var(--success)" }} aria-label="Completado" />}
        </button>
      ))}

      {sections.length > 0 && (
        <div className="my-2 border-t" style={{ borderColor: "var(--border)" }} />
      )}

      <button
        type="button"
        onClick={() => scrollTo("continua")}
        aria-current={isActive("continua")}
        className={`canto-pilula relative flex items-center gap-2 text-sm py-2 px-2 rounded-md transition-colors text-left w-full ${isActive("continua") ? "" : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"}`}
        style={{
          ...(isActive("continua") ? { color: "var(--accent)" } : {}),
          fontWeight: isActive("continua") ? 600 : 400,
        }}
      >
        <ChevronRight
          className="h-4 w-4 shrink-0"
          style={{ color: isActive("continua") ? "var(--accent)" : "var(--text-muted)" }}
        />
        <span className="min-w-0 truncate">Continúa tu aprendizaje</span>
      </button>
    </div>
  );
}
