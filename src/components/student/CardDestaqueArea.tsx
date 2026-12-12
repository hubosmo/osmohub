"use client";

import Link from "next/link";
import { BookOpen } from "lucide-react";
import { useIsMobile } from "@/hooks/useIsMobile";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { CapaReflexo } from "./CapaReflexo";

interface CardDestaqueAreaProps {
  titulo: string;
  descricao?: string | null;
  // Capa já escolhida pelo tema (dark/light); null mostra um ícone na cor da área
  capa: string | null;
  capaAlt: string;
  totalTemas: number;
  // Primeiro tema; null = área ainda sem temas publicados ("Próximamente" no lugar do botão)
  href: string | null;
  accentColor: string;
}

// Card de destaque com a capa da área, usado na página da UP (área selecionada) e na página da área.
// As capas de área são quadradas: a altura vem do card (o flex estica a caixa da imagem), então no celular a
// largura acompanha a altura do card (~112px) para a capa aparecer quase inteira.
export function CardDestaqueArea({ titulo, descricao, capa, capaAlt, totalTemas, href, accentColor }: CardDestaqueAreaProps) {
  const isMobile = useIsMobile();

  return (
    <div
      className="group rounded-2xl overflow-hidden mb-6 flex flex-row"
      style={{ border: "1px solid var(--border)", ...VIDRO_FOSCO }}
    >
      <div
        className="relative shrink-0 overflow-hidden border-r"
        style={{
          borderColor: "var(--border)",
          width: isMobile ? 112 : 144,
          backgroundColor: `color-mix(in srgb, ${accentColor} 12%, var(--bg-elevated))`,
        }}
      >
        {capa ? (
          // eslint-disable-next-line @next/next/no-img-element -- capa externa (Supabase Storage) com proporção definida pelo contêiner
          <img src={capa} alt={capaAlt} className="w-full h-full object-cover" />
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
            <p
              className="line-clamp-2"
              style={{ color: "var(--text-secondary)", fontSize: isMobile ? "11px" : "13px", lineHeight: 1.5 }}
            >
              {descricao}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 mt-2">
          <div className="flex items-center gap-1.5 flex-1 min-w-0">
            <div className="flex-1 rounded-full" style={{ height: 3, backgroundColor: "var(--bg-elevated)" }}>
              <div className="h-full w-0 rounded-full" style={{ backgroundColor: accentColor }} />
            </div>
            <span className="shrink-0 tabular-nums" style={{ color: "var(--text-muted)", fontSize: "10px" }}>
              0/{totalTemas}
            </span>
          </div>
          {href ? (
            <Link
              href={href}
              className="shrink-0 rounded-lg font-semibold transition-opacity hover:opacity-90 whitespace-nowrap"
              style={{
                backgroundColor: accentColor,
                color: "white",
                fontSize: isMobile ? "11px" : "13px",
                padding: isMobile ? "5px 10px" : "6px 16px",
              }}
            >
              {isMobile ? "Comenzar" : "Comenzar curso"}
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
