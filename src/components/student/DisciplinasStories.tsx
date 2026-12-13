import Link from "next/link";
import { BookOpen } from "lucide-react";
import { ThemeAwareCapa } from "./ThemeAwareCapa";
import { CapaReflexo } from "./CapaReflexo";
import { nomeDoNivel } from "@/lib/brand";
import { cascata } from "@/lib/motion";

type Disciplina = {
  id: string;
  slug: string;
  nome: string;
  icone: string | null;
  cor_destaque: string | null;
  capa_url: string | null;
  capa_url_light: string | null;
  capa_vertical_url: string | null;
  capa_vertical_url_light: string | null;
  _count: { areas: number };
};

// Disciplinas (UPs) como capas verticais. Computador: até 4 por linha. Celular: duas fileiras, 2 capas visíveis
// em cada, deslizando para o lado (com 6 são 3 em cima e 3 embaixo). O desenho fica em globals.css (.stories-ups).
export function DisciplinasStories({ cursoSlug, accentColor, disciplinas }: {
  cursoSlug: string;
  accentColor: string;
  disciplinas: Disciplina[];
}) {
  const colunas = Math.max(2, Math.ceil(disciplinas.length / 2));
  // Havendo mais para o lado, a capa fica um pouco mais estreita e a seguinte aparece na borda (convite a deslizar)
  const largura = colunas > 2 ? "44%" : "calc(50% - 0.375rem)";

  return (
    <div className="stories-ups -mx-4 px-4 md:mx-0 md:px-0" style={{ "--colunas": colunas, "--largura": largura } as React.CSSProperties}>
      {disciplinas.map((disciplina, i) => {
        const color = disciplina.cor_destaque ?? accentColor;
        const temVertical = !!(disciplina.capa_vertical_url || disciplina.capa_vertical_url_light);
        const temQuadrada = !!(disciplina.capa_url || disciplina.capa_url_light);
        return (
          <Link
            key={disciplina.id}
            href={`/cursos/${cursoSlug}/${disciplina.slug}`}
            aria-label={disciplina.nome}
            data-som="cartao"
            className="entra group relative block snap-start overflow-hidden rounded-2xl transition-transform duration-300 hover:-translate-y-1.5"
            style={{ aspectRatio: "9/16", border: "1px solid var(--border)", backgroundColor: "var(--bg-surface)", ...cascata(i + 1) }}
          >
            {temVertical ? (
              <ThemeAwareCapa
                capaUrlDark={disciplina.capa_vertical_url}
                capaUrlLight={disciplina.capa_vertical_url_light}
                alt={disciplina.nome}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            ) : (
              // Sem capa vertical: a quadrada inteira (cortada ela perderia o texto) e o nome embaixo
              <div
                className="flex h-full w-full flex-col items-center justify-center gap-3 px-3"
                style={{ background: `linear-gradient(160deg, color-mix(in srgb, ${color} 20%, transparent) 0%, color-mix(in srgb, ${color} 55%, transparent) 100%)` }}
              >
                {temQuadrada ? (
                  <span className="block w-full overflow-hidden rounded-xl" style={{ aspectRatio: "1/1" }}>
                    <ThemeAwareCapa capaUrlDark={disciplina.capa_url} capaUrlLight={disciplina.capa_url_light} alt="" className="w-full h-full object-cover" />
                  </span>
                ) : disciplina.icone ? (
                  <span className="text-5xl">{disciplina.icone}</span>
                ) : (
                  <BookOpen className="h-12 w-12 opacity-40" style={{ color }} />
                )}
                <span className="text-center text-base font-bold" style={{ color: "var(--text-primary)" }}>{disciplina.nome}</span>
              </div>
            )}

            <CapaReflexo ordem={i} />

            <div className="absolute inset-x-0 bottom-0 px-3 py-2" style={{ background: "linear-gradient(to top, var(--capa-overlay) 0%, transparent 100%)" }}>
              <p className="text-white/70 text-xs">
                {disciplina._count.areas} {nomeDoNivel("area", { quantidade: disciplina._count.areas, minusculo: true })}
              </p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
