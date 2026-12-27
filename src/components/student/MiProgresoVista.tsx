import { Dica } from "@/components/ui/Dica";
import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight, ClipboardCheck } from "lucide-react";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { AnelProgresso } from "@/components/student/AnelProgresso";
import { UpsDoCurso } from "@/components/student/UpsDoCurso";
import { NumeroQueSobe } from "@/components/student/NumeroQueSobe";
import { TituloCapa } from "@/components/student/TituloCapa";
import { BarraDeProgresso } from "@/components/student/BarraDeProgresso";
import { EstadoVazio, CLASSE_ACAO_VAZIO } from "@/components/student/EstadoVazio";
import { MARCA } from "@/lib/brand";
import { cascata } from "@/lib/motion";
import { PONTUACAO_APROVACAO } from "@/lib/progresso";
import type { ProgressoCurso } from "@/lib/db/meu-progresso";

const pct = (completos: number, total: number) => (total > 0 ? Math.round((completos / total) * 100) : 0);

// «Mi progreso»: temas completos por UP y materia, y los cuestionarios que conviene repasar
export function MiProgresoVista({ cursos, actual, upInicial, upDelUltimo, continuar, nivel, logros }: { cursos: ProgressoCurso[]; actual: ProgressoCurso; upInicial?: string; upDelUltimo?: string; continuar?: { path: string; titulo: string }; nivel?: ReactNode; logros?: ReactNode }) {
  const abas = cursos.length > 1 && (
    <nav aria-label="Curso" className="entra mb-5 flex flex-wrap gap-2" style={cascata(1)}>
      {cursos.map((c) => {
        const activo = c.slug === actual.slug;
        return (
          <Link
            key={c.slug}
            href={`/mi-progreso?curso=${c.slug}`}
            aria-current={activo ? "page" : undefined}
            className="canto-pilula whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold no-underline transition-colors"
            style={{
              borderColor: activo ? "var(--accent)" : "var(--border)",
              backgroundColor: activo ? "var(--accent)" : "var(--bg-elevated)",
              color: activo ? "white" : "var(--text-secondary)",
            }}
          >
            {c.nome}
          </Link>
        );
      })}
    </nav>
  );

  // Curso publicado, mas sem temas todavía: la pestaña existe y lo explica
  if (actual.total === 0) {
    return (
      <>
        {abas}
        <EstadoVazio selo={["muy", "pronto"]} texto={`Todavía no hay temas en ${actual.nome}. Cuando se publiquen, aquí verás tu progreso.`} acao={<Link href="/cursos" className={CLASSE_ACAO_VAZIO}>Explorar</Link>} />
      </>
    );
  }

  return (
    <>
      {abas}

      {nivel}

      {/* Resumo estreito à esquerda e, ao lado, os cuestionarios para repasar (no celular, um abaixo do outro) */}
      <div className="entra mb-8 grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]" style={cascata(2)}>
        <section aria-labelledby="progreso-general" className="flex min-w-0 flex-col">
          <h2 id="progreso-general" className="mb-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>Tu avance</h2>
          <div className="sombra-cartao flex flex-1 flex-col rounded-2xl border border-[var(--border)] p-4" style={VIDRO_FOSCO}>
            <div className="flex items-center gap-4">
              <div className="relative shrink-0 [&>svg]:h-20 [&>svg]:w-20">
                <AnelProgresso completos={actual.completos} total={actual.total} cor="var(--accent)" tamanho={80} espessura={1.7} trilha={0.18} brilho />
                <span className="absolute inset-0 flex items-center justify-center text-base font-bold tabular-nums" style={{ color: "var(--text-primary)" }}>
                  <NumeroQueSobe valor={pct(actual.completos, actual.total)} sufixo=" %" />
                </span>
              </div>
              <div className="min-w-0">
                {MARCA.recursos.tituloCapa ? (
                  <TituloCapa como="span" nome={actual.nome} className="titulo-capa-card items-start text-left" />
                ) : (
                  <p className="text-lg font-bold leading-tight" style={{ color: "var(--text-primary)" }}>{actual.nome}</p>
                )}
                {/* O anel já mostra o percentual de temas: aqui só o número */}
                <p className="mt-2 text-xs" style={{ color: "var(--text-secondary)" }}><strong className="text-sm tabular-nums" style={{ color: "var(--text-primary)" }}>{actual.completos} de {actual.total}</strong> temas completos</p>
              </div>
            </div>
            <div className="mt-4">
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}><strong className="text-sm tabular-nums" style={{ color: "var(--text-primary)" }}>{actual.cuestionariosAprobados} de {actual.cuestionariosTotal}</strong> cuestionarios aprobados</p>
              <div className="mt-1.5"><BarraDeProgresso completos={actual.cuestionariosAprobados} total={actual.cuestionariosTotal} rotulo={`Cuestionarios aprobados en ${actual.nome}`} /></div>
              <p className="mt-1 text-[11px]" style={{ color: "var(--text-muted)" }}>Aprobado con {PONTUACAO_APROVACAO} % o más</p>
            </div>
            {continuar && (
              <div className="mt-auto pt-4">
                <Dica texto={continuar.titulo}>
                  <Link href={continuar.path} data-som="clique" className="btn-capa inline-flex items-center justify-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold text-white no-underline" style={{ backgroundColor: "var(--accent)" }}>
                    Continuar donde lo dejaste
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </Dica>
              </div>
            )}
          </div>
        </section>

    <section aria-labelledby="progreso-repasar" className="flex min-w-0 flex-col">
          <h2 id="progreso-repasar" className="mb-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>Para repasar</h2>
          {actual.repasar.length === 0 ? (
            <EstadoVazio
              compacto
              selo={["todo", "al día"]}
              icone={ClipboardCheck}
              texto={`No tienes cuestionarios por debajo del ${PONTUACAO_APROVACAO} %. Cuando hagas uno y no llegues a esa nota, aparecerá aquí para que lo repases.`}
              acao={<Link href="/cuestionarios" className={CLASSE_ACAO_VAZIO}>Ir a cuestionarios</Link>}
            />
          ) : (
            <ul className="flex flex-1 flex-col gap-2">
              {actual.repasar.map((r) => (
                <li key={r.quizId} className="flex flex-1">
                  <Link
                    href={`/cuestionarios/${r.quizId}`}
                    data-som="cartao"
                    className="group flex w-full items-center gap-3 rounded-xl border border-[var(--border)] px-4 py-3 no-underline transition-transform duration-200 motion-safe:hover:-translate-y-0.5"
                    style={VIDRO_FOSCO}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px]" style={{ color: "var(--text-muted)" }}>{r.up} · {r.materia}</p>
                      <p className="truncate text-sm font-bold" style={{ color: "var(--text-primary)" }}>{r.titulo}</p>
                    </div>
                    {/* Nota contra a meta de aprovação: quão perto de passar */}
                  <span className="hidden w-32 shrink-0 flex-col gap-1 sm:flex">
                    <BarraDeProgresso completos={r.melhor} total={100} cor="var(--accent)" rotulo={`Mejor nota en ${r.titulo}`} />
                    <span className="text-[11px] tabular-nums" style={{ color: "var(--text-secondary)" }}>{r.melhor} % · faltan {Math.max(PONTUACAO_APROVACAO - r.melhor, 0)} pts</span>
                  </span>
                  <span className="btn-capa shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold text-white" style={{ backgroundColor: "var(--accent)" }}>Repasar</span>
                </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="entra mb-8" style={cascata(3)} aria-labelledby="progreso-ups">
        <h2 id="progreso-ups" className="mb-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>Por unidad y materia</h2>
        <UpsDoCurso ups={actual.ups} inicial={upInicial} aquiVas={upDelUltimo} />
      </section>

      {logros}
    </>
  );
}
