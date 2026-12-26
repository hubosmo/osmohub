import Link from "next/link";
import { CalendarDays, ChevronRight } from "lucide-react";
import { SecaoDoPainel } from "@/components/student/SecaoDoPainel";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { carregarPlanos } from "@/lib/db/calendario";
import { diasHasta, faltaPara, fechaCorta, hojeEnArgentina } from "@/lib/calendario";

const DIAS_DE_AVISO = 14;
const URGENTE = 3;

// No painel: o que se aproxima e o que toca hoje, com atalho para o calendário (ADR 0047). Sem nada, não aparece.
export async function AvisoDoCalendario({ userId }: { userId: string }) {
  const hoje = hojeEnArgentina();
  const dados = await carregarPlanos(userId, hoje).catch((e) => {
    console.error("[aviso-calendario]", e instanceof Error ? e.message : e);
    return null;
  });
  if (!dados) return null;

  // O que está perto, mais os parciais com plano mesmo que longe
  const proximas = dados.eventos.filter((e) => e.fecha >= hoje && (diasHasta(e.fecha, hoje) <= DIAS_DE_AVISO || dados.planos[e.id])).slice(0, 3);
  if (!proximas.length) return null;

  // Temas de hoje ainda pendentes, sem repetir entre dois parciais
  const deHoje = [...new Map(Object.values(dados.planos).flatMap((p) => p.hoje.temas).map((t) => [t.id, t])).values()];
  const pendentes = deHoje.filter((t) => !t.completo);

  return (
    <SecaoDoPainel titulo="Tu calendario">
      <Link href="/plan-de-estudios" data-som="cartao" className="grid gap-4 rounded-xl border border-[var(--border)] p-4 no-underline transition-colors hover:border-[var(--accent)] sm:p-5 lg:grid-cols-2" style={VIDRO_FOSCO}>
        <ul className="flex min-w-0 flex-col gap-2">
          {proximas.map((e) => {
            const dias = diasHasta(e.fecha, hoje);
            return (
              <li key={e.id} className="flex items-center gap-3">
                <CalendarDays className="h-4 w-4 shrink-0" style={{ color: dias <= URGENTE ? "var(--accent)" : "var(--text-muted)" }} aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{e.titulo}</span>
                  <span className="block text-xs" style={{ color: "var(--text-muted)" }}>{fechaCorta(e.fecha)}{e.hora ? ` · ${e.hora}` : ""}</span>
                </span>
                <span className="shrink-0 text-xs font-bold" style={{ color: dias <= URGENTE ? "var(--accent)" : "var(--text-secondary)" }}>{faltaPara(dias)}</span>
              </li>
            );
          })}
        </ul>

        <div className="flex min-w-0 flex-col justify-center gap-1 border-t pt-3 lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0" style={{ borderColor: "var(--border)" }}>
          {pendentes.length > 0 ? (
            <>
              <p className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>Hoy te toca: {pendentes.length} {pendentes.length === 1 ? "tema" : "temas"}</p>
              <p className="truncate text-sm" style={{ color: "var(--text-secondary)" }}>{pendentes.slice(0, 2).map((t) => t.titulo).join(" · ")}</p>
            </>
          ) : (
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              {deHoje.length > 0 ? "¡Completaste los temas de hoy!" : "Hoy no tienes temas pendientes en tu plan."}
            </p>
          )}
          <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold" style={{ color: "var(--accent)" }}>
            Ver mi calendario <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
      </Link>
    </SecaoDoPainel>
  );
}
