import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

type TopicLink = { slug: string; titulo: string };

interface TopicPrevNextProps {
  areaPath: string;
  prevTopico: TopicLink | null;
  nextTopico: TopicLink | null;
}

export function TopicPrevNext({ areaPath, prevTopico, nextTopico }: TopicPrevNextProps) {
  return (
    <div id="continua" className="mt-14 pt-8" style={{ borderTop: "1px solid var(--border)" }}>
      <h2 className="text-base font-semibold mb-5" style={{ color: "var(--accent)" }}>
        Continúa tu aprendizaje
      </h2>
      {/* Duas colunas iguais, lado a lado também no celular; o título pode ocupar até 2 linhas */}
      <div className="grid grid-cols-2 gap-2 sm:gap-3 sm:max-w-xl">
        {prevTopico && (
          <Link
            href={`${areaPath}/${prevTopico.slug}`}
            className="group flex min-w-0 items-center gap-1.5 rounded-xl px-2.5 py-2.5 sm:gap-2 sm:px-4 sm:py-3 transition-all hover:shadow-sm"
            style={{ border: "1px solid var(--border)", backgroundColor: "var(--bg-surface)" }}
          >
            <ChevronLeft className="h-4 w-4 shrink-0 transition-transform group-hover:-translate-x-0.5" style={{ color: "var(--text-muted)" }} />
            <div className="min-w-0">
              <p className="text-[10px] sm:text-[11px] uppercase tracking-wide" style={{ color: "var(--text-muted)" }}>Anterior</p>
              <p className="text-xs sm:text-sm font-medium leading-snug line-clamp-2" style={{ color: "var(--text-primary)" }}>{prevTopico.titulo}</p>
            </div>
          </Link>
        )}

        {nextTopico && (
          <Link
            href={`${areaPath}/${nextTopico.slug}`}
            className="group col-start-2 flex min-w-0 items-center gap-1.5 rounded-xl px-2.5 py-2.5 sm:gap-2 sm:px-4 sm:py-3 text-right transition-all hover:shadow-sm"
            style={{ border: "1px solid var(--border)", backgroundColor: "var(--bg-surface)" }}
          >
            <div className="min-w-0 flex-1">
              <p className="text-[10px] sm:text-[11px] uppercase tracking-wide" style={{ color: "var(--text-muted)" }}>Siguiente</p>
              <p className="text-xs sm:text-sm font-medium leading-snug line-clamp-2" style={{ color: "var(--text-primary)" }}>{nextTopico.titulo}</p>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" style={{ color: "var(--text-muted)" }} />
          </Link>
        )}
      </div>
    </div>
  );
}
