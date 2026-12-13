import type { CSSProperties } from "react";
import Link from "next/link";
import { BookOpen, ChevronRight } from "lucide-react";
import { ThemeAwareCapa } from "./ThemeAwareCapa";
import { CapaReflexo } from "./CapaReflexo";
import { nomeDoNivel } from "@/lib/brand";

type Curso = {
  id: string;
  slug: string;
  nome: string;
  descricao: string | null;
  capa_url: string | null;
  capa_url_light: string | null;
  cor_destaque: string | null;
  icone: string | null;
  _count: { disciplinas: number };
};

export function DashboardCursos({ cursos }: { cursos: Curso[] }) {
  if (cursos.length === 0) return null;

  return (
    <section className="max-w-5xl mx-auto py-8">
      <style>{`
        .dc-header { padding: 0 1rem; }
        .dc-list {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
          gap: 20px;
          padding: 0 1rem;
        }
        .dc-card { flex: none; }
        @media (max-width: 639px) {
          .dc-list {
            display: flex;
            flex-direction: row;
            overflow-x: auto;
            scroll-snap-type: x mandatory;
            -webkit-overflow-scrolling: touch;
            gap: 12px;
            padding: 0 16px 8px;
            scrollbar-width: none;
          }
          .dc-list::-webkit-scrollbar { display: none; }
          .dc-card { flex: 0 0 160px; scroll-snap-align: start; }
        }
        @media (min-width: 1024px) {
          .dc-header { padding: 0 2rem; }
          .dc-list { padding: 0 2rem; gap: 20px; }
        }
      `}</style>

      <div className="dc-header entra flex items-center justify-between mb-5" style={{ "--ordem": 3 } as CSSProperties}>
        <h2 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
          {nomeDoNivel("curso", { plural: true })} disponibles
        </h2>
        <Link
          href="/cursos"
          className="group flex items-center gap-1 text-sm font-medium"
          style={{ color: "var(--accent)" }}
        >
          Ver todos <ChevronRight className="h-4 w-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
        </Link>
      </div>

      <div className="dc-list">
        {cursos.map((curso, i) => {
          const hasCapa = !!(curso.capa_url || curso.capa_url_light);
          return (
            <Link
              key={curso.id}
              href={`/cursos/${curso.slug}`}
              data-som="cartao"
              className="dc-card entra group flex flex-col rounded-2xl overflow-hidden transition-transform duration-300 hover:-translate-y-1.5"
              style={{
                border: "1px solid var(--border)",
                backgroundColor: "var(--bg-surface)",
                boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
                "--ordem": 4 + Math.min(i, 6),
              } as CSSProperties}
            >
              {/* Capa — proporção natural da imagem */}
              <div className="relative w-full overflow-hidden">
                {hasCapa ? (
                  <ThemeAwareCapa
                    capaUrlDark={curso.capa_url}
                    capaUrlLight={curso.capa_url_light}
                    alt={curso.nome}
                    className="w-full h-auto block transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div
                    className="w-full h-full flex flex-col items-center justify-center gap-3"
                    style={{
                      background: curso.cor_destaque
                        ? `linear-gradient(160deg, ${curso.cor_destaque}33 0%, ${curso.cor_destaque}99 100%)`
                        : "linear-gradient(160deg, var(--bg-elevated) 0%, var(--bg-surface) 100%)",
                    }}
                  >
                    {curso.icone ? (
                      <span className="text-5xl">{curso.icone}</span>
                    ) : (
                      <BookOpen
                        className="h-12 w-12 opacity-40"
                        style={{ color: curso.cor_destaque ?? "var(--accent)" }}
                      />
                    )}
                  </div>
                )}

                {/* Reflexo: hover no computador, automático no celular */}
                <CapaReflexo ordem={i} />

                {/* Contagem de materias no rodapé */}
                <div
                  className="absolute bottom-0 left-0 right-0 px-3 py-2"
                  style={{
                    background: "linear-gradient(to top, var(--capa-overlay) 0%, transparent 100%)",
                  }}
                >
                  <p className="text-white/70 text-xs">
                    {curso._count.disciplinas}{" "}
                    {nomeDoNivel("disciplina", { quantidade: curso._count.disciplinas, minusculo: true })}
                  </p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
