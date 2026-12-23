import { Dica } from "@/components/ui/Dica";
import Link from "next/link";
import { CheckCircle2, ChevronRight, RotateCcw } from "lucide-react";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { AnelProgresso } from "@/components/student/AnelProgresso";
import { NumeroQueSobe } from "@/components/student/NumeroQueSobe";
import { TituloCapa } from "@/components/student/TituloCapa";
import { MARCA } from "@/lib/brand";
import { proximaMeta } from "@/lib/progresso";
import type { ProgressoCurso } from "@/lib/db/meu-progresso";

// Card do painel, ao lado do «Continúa donde lo dejaste»: anel com o percentual, dados do curso e a porta para «Mi progreso».
// O card inteiro leva a /mi-progreso; o chip «para repasar» leva direto à lista (por isso fica acima do link esticado).
export function ProgresoResumen({ progreso }: { progreso: ProgressoCurso }) {
  const { completos, total, cuestionariosAprobados, repasar } = progreso;
  const pct = total > 0 ? Math.round((completos / total) * 100) : 0;
  const completo = total > 0 && completos === total;
  const empezo = completos > 0 || cuestionariosAprobados > 0;
  const destino = `/mi-progreso?curso=${progreso.slug}`;
  const { meta, faltan, final } = proximaMeta(completos, total);
  const siguiente = repasar[0];

  return (
    <div
      data-som="cartao"
      className="group relative flex h-full flex-col gap-2.5 rounded-xl sm:gap-4 border border-[var(--border)] p-4 transition-transform duration-200 motion-safe:hover:-translate-y-0.5"
      style={VIDRO_FOSCO}
    >
      <div className="flex items-start justify-between gap-3">
        {/* Nome do curso no estilo das capas, no canto superior esquerdo */}
        <div className="min-w-0 pt-1">
          {MARCA.recursos.tituloCapa ? (
            <TituloCapa como="h2" nome={progreso.nome} className="titulo-capa-card items-start text-left" />
          ) : (
            <h3 className="text-lg font-bold leading-tight" style={{ color: "var(--text-primary)" }}>{progreso.nome}</h3>
          )}
        </div>
        <div className="relative shrink-0 [&>svg]:h-16 [&>svg]:w-16 sm:[&>svg]:h-[84px] sm:[&>svg]:w-[84px]">
          <AnelProgresso completos={completos} total={total} cor="var(--accent)" tamanho={84} espessura={1.7} trilha={0.18} brilho />
          <span className="absolute inset-0 flex items-center justify-center text-sm font-bold tabular-nums sm:text-base" style={{ color: "var(--text-primary)" }}>
            {completo ? <CheckCircle2 className="h-6 w-6" style={{ color: "var(--accent)" }} aria-label="Curso completo" /> : <NumeroQueSobe valor={pct} sufixo=" %" />}
          </span>
        </div>
      </div>

      <div className="min-w-0 sm:-mt-2">
        <p className="text-sm font-bold leading-snug" style={{ color: "var(--text-primary)" }}>
          {completo ? "¡Curso completo!" : !empezo ? "Empieza por tu primer tema" : <>{final ? "Meta final: completar el curso" : `Próxima meta: ${meta} temas`}<span className="font-normal" style={{ color: "var(--text-secondary)" }}> · te faltan {faltan}</span></>}
        </p>
      </div>

      {/* Directo al cuestionario de menor nota; la lista completa queda en «Mi progreso» */}
      {siguiente ? (
        <Dica texto={siguiente.titulo} className="relative z-10 inline-flex min-w-0 max-w-full self-start">
          <Link
            href={`/cuestionarios/${siguiente.quizId}`}
            data-som="clique"
            className="inline-flex min-w-0 max-w-full items-center gap-2 rounded-full border border-[var(--accent)] px-2.5 py-1 text-xs font-semibold text-[var(--accent)] no-underline transition-colors hover:bg-[var(--accent)] hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">Repasar: {siguiente.titulo} · {siguiente.melhor} %</span>
          </Link>
        </Dica>
      ) : empezo && !completo ? (
        <p className="flex items-center gap-2 text-xs" style={{ color: "var(--text-secondary)" }}>
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--text-muted)" }} aria-hidden="true" />
          Vas al día con los cuestionarios
        </p>
      ) : null}

      <Link
        href={destino}
        data-som="clique"
        className="mt-auto flex items-center gap-1 text-xs font-semibold no-underline after:absolute after:inset-0 after:content-['']"
        style={{ color: "var(--accent)" }}
      >
        Ver mi progreso completo
        <ChevronRight className="h-3.5 w-3.5 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" aria-hidden="true" />
      </Link>
    </div>
  );
}

// Mientras llega el cálculo: el mismo tamaño, para que el panel no se mueva
export function ProgresoSkeleton() {
  return <div className="h-full min-h-[192px] animate-pulse rounded-xl border" style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--border)" }} />;
}
