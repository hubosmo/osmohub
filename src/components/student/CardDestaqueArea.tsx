"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BookOpen, ChevronDown, ChevronRight } from "lucide-react";
import { useIsMobile } from "@/hooks/useIsMobile";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { CapaReflexo } from "./CapaReflexo";
import { StatusBadge } from "./StatusBadge";
import { cascata } from "@/lib/motion";
import type { CSSProperties } from "react";

interface CardDestaqueAreaProps {
  // Onde a área fica (curso › disciplina), na linha de cima
  trilha: string;
  // Título do próximo tema («Sigue: …»)
  siguiente?: string | null;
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
// Mesmo desenho do card «Continúa donde lo dejaste» do painel (ContinuarUnidad).
// As capas de área são quadradas: a capa é uma caixa quadrada de tamanho fixo, solta ao lado do texto. A descrição longa
// abre com «Ver más» e o card cresce sem mexer na imagem.
export function CardDestaqueArea({ trilha, siguiente, titulo, descricao, capa, capaAlt, completos, total, acao, href, accentColor }: CardDestaqueAreaProps) {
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

  // Mesma leitura do selo do card «Continuar» do painel
  const status = total === 0 ? null : acao === "Repasar" ? "completa" : acao === "Continuar" ? "em-progresso" : "incompleta";

  const rodape = (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2 flex-1 min-w-0">
        {total > 0 && (
          <>
            <div className="flex-1 max-w-48 rounded-full overflow-hidden" style={{ height: 6, backgroundColor: "var(--bg-elevated)" }}>
              <div className="barra-enche h-full rounded-full" style={{ width: `${(completos / total) * 100}%`, backgroundColor: accentColor }} />
            </div>
            <span className="truncate text-[11px] tabular-nums" style={{ color: "var(--text-secondary)" }}>
              {completos} de {total} tema{total !== 1 ? "s" : ""}
            </span>
          </>
        )}
      </div>
      {href ? (
        <Link
          href={href}
          data-som="clique"
          className="btn-capa relative z-[2] shrink-0 flex items-center gap-1 px-4 py-2 rounded-lg text-[11px] font-bold text-white uppercase tracking-wide no-underline transition-opacity hover:opacity-90"
          style={{ backgroundColor: accentColor }}
        >
          {acao}
          <ChevronRight className="h-3.5 w-3.5 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      ) : (
        <span className="shrink-0 whitespace-nowrap text-xs" style={{ color: "var(--text-muted)" }}>Próximamente</span>
      )}
    </div>
  );

  return (
    <div
      className={`sombra-cartao borda-luz entra group relative rounded-xl overflow-hidden mb-6 ${href ? "transition-transform duration-200 motion-safe:hover:-translate-y-0.5" : ""}`}
      style={{ border: "1px solid var(--border)", ...VIDRO_FOSCO, ...cascata(2), "--tema-cor": accentColor } as CSSProperties}
    >
      <div className="flex">
        {/* Capa solta, quadrada e do mesmo tamanho aberto ou recolhido: o texto cresce ao lado, sem esticar nem recortar a imagem */}
        <div
          className={`relative shrink-0 self-start overflow-hidden rounded-lg ${isMobile ? "m-3 mr-0" : "m-4 mr-0"}`}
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

        <div className="flex flex-col justify-between gap-3 flex-1 min-w-0 p-3 sm:p-4">
          <div>
            <p className="truncate text-[11px]" style={{ color: "var(--text-secondary)" }}>{trilha}</p>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1">
              <p className="text-sm sm:text-base font-bold leading-snug line-clamp-2" style={{ color: "var(--text-primary)" }}>
                {titulo}
              </p>
              {status && (
                <span className={status === "completa" ? "inline-flex selo-salta" : "inline-flex"}>
                  <StatusBadge status={status} compacto />
                </span>
              )}
            </div>
            {descricao && (
              <>
                <p ref={textoRef} className={`mt-1 text-xs leading-normal ${aberto ? "" : "line-clamp-2"}`} style={{ color: "var(--text-secondary)" }}>
                  {descricao}
                </p>
                {(cortado || aberto) && (
                  <button
                    type="button"
                    data-som="clique"
                    aria-expanded={aberto}
                    onClick={() => setAbertoDe(aberto ? null : titulo)}
                    className="relative z-[2] mt-1 inline-flex cursor-pointer items-center gap-1 text-xs font-semibold"
                    style={{ color: accentColor }}
                  >
                    {aberto ? "Ver menos" : "Ver más"}
                    <ChevronDown className={`h-3.5 w-3.5 transition-transform ${aberto ? "rotate-180" : ""}`} aria-hidden="true" />
                  </button>
                )}
              </>
            )}
            {siguiente && (
              <p className="text-xs mt-2 line-clamp-2" style={{ color: "var(--text-secondary)" }}>
                Sigue: <strong style={{ color: "var(--text-primary)" }}>{siguiente}</strong>
              </p>
            )}
          </div>
          {!isMobile && rodape}
        </div>
      </div>
      {isMobile && <div className="px-3 pb-3">{rodape}</div>}
      {/* O card inteiro leva ao mesmo lugar do botão; «Ver más» e o botão ficam por cima (z-[2]) */}
      {href && <Link href={href} data-som="cartao" aria-hidden="true" tabIndex={-1} className="absolute inset-0 z-[1]" />}
    </div>
  );
}
