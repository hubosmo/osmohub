"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BookOpen, ChevronDown } from "lucide-react";
import { useIsMobile } from "@/hooks/useIsMobile";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { CapaReflexo } from "./CapaReflexo";
import { cascata } from "@/lib/motion";
import type { CSSProperties } from "react";

interface CardDestaqueAreaProps {
  titulo: string;
  descricao?: string | null;
  // Capa já escolhida pelo tema (dark/light); null mostra um ícone na cor da área
  capa: string | null;
  capaAlt: string;
  // Progresso real do aluno (só temas com parte mensurável; total 0 esconde a barra)
  completos: number;
  total: number;
  acao: string;
  // Próximo tema a estudar; null = área ainda sem temas publicados ("Próximamente" no lugar do botão)
  href: string | null;
  accentColor: string;
}

// Card de destaque com a capa da área, usado na página da UP (área selecionada) e na página da área.
// As capas de área são quadradas: a capa é uma caixa quadrada de tamanho fixo, solta ao lado do texto. A descrição longa
// abre com «Ver más» e o card cresce sem mexer na imagem.
export function CardDestaqueArea({ titulo, descricao, capa, capaAlt, completos, total, acao, href, accentColor }: CardDestaqueAreaProps) {
  const isMobile = useIsMobile();
  // Guarda o título da matéria aberta (e não um booleano): ao trocar a matéria do card, ele volta recolhido
  const [abertoDe, setAbertoDe] = useState<string | null>(null);
  const aberto = abertoDe === titulo;
  const textoRef = useRef<HTMLParagraphElement>(null);
  const [cortado, setCortado] = useState(false);
  useEffect(() => {
    const el = textoRef.current;
    if (!el || aberto) return;
    // O observador avisa ao começar a observar e a cada mudança de tamanho: só oferece "Ver más" se o texto foi cortado
    const observador = new ResizeObserver(() => setCortado(el.scrollHeight > el.clientHeight + 1));
    observador.observe(el);
    return () => observador.disconnect();
  }, [aberto, descricao, isMobile]);

  return (
    <div
      className="sombra-cartao borda-luz entra group rounded-2xl overflow-hidden mb-6 flex flex-row"
      style={{ border: "1px solid var(--border)", ...VIDRO_FOSCO, ...cascata(2), "--tema-cor": accentColor } as CSSProperties}
    >
      {/* Capa solta, quadrada e do mesmo tamanho aberto ou recolhido: o texto cresce ao lado, sem esticar nem recortar a imagem
          (mesmo formato do card «Continuar» do dashboard) */}
      <div
        className={`relative shrink-0 self-start overflow-hidden rounded-lg ${isMobile ? "m-3 mr-0" : "m-5 mr-0"}`}
        style={{
          width: isMobile ? 112 : 160,
          height: isMobile ? 112 : 160,
          backgroundColor: `color-mix(in srgb, ${accentColor} 12%, var(--bg-elevated))`,
        }}
      >
        {capa ? (
          // eslint-disable-next-line @next/next/no-img-element -- capa externa (Supabase Storage) com proporção definida pelo contêiner
          <img src={capa} alt={capaAlt} className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <BookOpen className="h-8 w-8 opacity-40" style={{ color: accentColor }} />
          </div>
        )}
        {/* A key faz o reflexo passar de novo quando a UP troca a matéria do card */}
        <CapaReflexo key={titulo} />
      </div>

      <div className="flex-1 min-w-0 flex flex-col justify-between" style={{ padding: isMobile ? "10px 12px" : "20px" }}>
        <div>
          <p
            className="font-bold mb-1 line-clamp-2"
            style={{ color: accentColor, fontSize: isMobile ? "13px" : "15px", lineHeight: 1.3 }}
          >
            {titulo}
          </p>
          {descricao && (
            <>
              <p
                ref={textoRef}
                className={aberto ? undefined : isMobile ? "line-clamp-2" : "line-clamp-3"}
                style={{ color: "var(--text-secondary)", fontSize: isMobile ? "11px" : "13px", lineHeight: 1.5 }}
              >
                {descricao}
              </p>
              {(cortado || aberto) && (
                <button
                  type="button"
                  data-som="clique"
                  aria-expanded={aberto}
                  onClick={() => setAbertoDe(aberto ? null : titulo)}
                  className="mt-1 inline-flex cursor-pointer items-center gap-1 font-semibold"
                  style={{ color: accentColor, fontSize: isMobile ? "11px" : "12px" }}
                >
                  {aberto ? "Ver menos" : "Ver más"}
                  <ChevronDown className={`h-3.5 w-3.5 transition-transform ${aberto ? "rotate-180" : ""}`} aria-hidden="true" />
                </button>
              )}
            </>
          )}
        </div>

        <div className="flex items-center gap-2 mt-2">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            {total > 0 && (
              <>
                <div className="flex-1 rounded-full overflow-hidden" style={{ height: 6, backgroundColor: "var(--bg-elevated)" }}>
                  <div className="barra-enche h-full rounded-full" style={{ width: `${(completos / total) * 100}%`, backgroundColor: accentColor }} />
                </div>
                <span className="shrink-0 tabular-nums" style={{ color: "var(--text-secondary)", fontSize: "11px" }}>
                  {isMobile ? `${completos}/${total}` : `${completos} de ${total} tema${total !== 1 ? "s" : ""}`}
                </span>
              </>
            )}
          </div>
          {href ? (
            <Link
              href={href}
              data-som="clique"
              className="btn-capa shrink-0 rounded-lg font-semibold transition-opacity hover:opacity-90 whitespace-nowrap"
              style={{
                backgroundColor: accentColor,
                color: "white",
                fontSize: isMobile ? "11px" : "13px",
                padding: isMobile ? "5px 10px" : "6px 16px",
              }}
            >
              {acao}
            </Link>
          ) : (
            <span className="shrink-0 whitespace-nowrap" style={{ color: "var(--text-muted)", fontSize: isMobile ? "11px" : "12px" }}>
              Próximamente
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
