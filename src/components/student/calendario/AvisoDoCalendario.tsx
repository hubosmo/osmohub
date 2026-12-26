import Link from "next/link";
import { CalendarDays, ChevronRight } from "lucide-react";
import { SecaoDoPainel } from "@/components/student/SecaoDoPainel";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { carregarPlanos } from "@/lib/db/calendario";
import { diasHasta, faltaPara, fechaCorta, hojeEnArgentina } from "@/lib/calendario";

const DIAS_DE_AVISO = 14;
const URGENTE = 3;

// No painel: o que se aproxima e o que toca hoje, com atalho para o calendário (ADR 0047). Sem nada, não aparece.
export async function AvisoDoCalendario({ userId, className }: { userId: string; className: string }) {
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
  const deHoje = [...new Map(Object.values(dados.planos).flatMap((p) => (p.hoje.tipo === "estudio" ? p.hoje.temas : [])).map((t) => [t.id, t])).values()];
  const pendentes = deHoje.filter((t) => !t.completo);
  const planos = Object.values(dados.planos);
  // Sem nada pendente hoje: diz por quê e mostra o próximo dia de estudo, para quem quiser adiantar
  const situacao = deHoje.length ? "¡Listo por hoy!" : planos.some((p) => p.hoje.tipo === "libre") ? "Hoy es día libre" : planos.some((p) => p.hoje.tipo === "repaso") ? "Hoy toca repasar" : "Hoy no tienes temas en tu plan";
  const seguinte = planos.flatMap((p) => p.proximos.slice(0, 1)).map((d) => d.fecha).sort()[0];
  const doSeguinte = [...new Map(planos.flatMap((p) => p.proximos.filter((d) => d.fecha === seguinte).flatMap((d) => d.temas)).map((t) => [t.id, t])).values()];
  const titulos = (temas: { titulo: string }[]) => temas.slice(0, 2).map((t) => t.titulo).join(" · ");

  return (
    <div className={className}>
      <SecaoDoPainel titulo="Tu calendario">
        <Link href="/plan-de-estudios" data-som="cartao" className="grid gap-4 rounded-xl border border-[var(--border)] p-4 no-underline transition-colors hover:border-[var(--accent)] sm:p-5 lg:grid-cols-2" style={VIDRO_FOSCO}>
          <ul className="flex min-w-0 flex-col gap-2">
            {proximas.map((e) => {
              const dias = diasHasta(e.fecha, hoje);
              const plano = dados.planos[e.id];
              return (
                <li key={e.id} className="flex items-center gap-3">
                  <CalendarDays className="h-4 w-4 shrink-0" style={{ color: dias <= URGENTE ? "var(--accent)" : "var(--text-muted)" }} aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{e.titulo}</span>
                    <span className="block text-xs" style={{ color: "var(--text-muted)" }}>{fechaCorta(e.fecha)}{e.hora ? ` · ${e.hora}` : ""}</span>
                    {plano && plano.total > 0 && (
                      <span className="mt-1.5 flex items-center gap-2">
                        <span className="h-1.5 max-w-40 flex-1 overflow-hidden rounded-full" style={{ backgroundColor: "var(--bg-elevated)" }}>
                          <span className="barra-enche block h-full rounded-full" style={{ width: `${(plano.vistos / plano.total) * 100}%`, backgroundColor: "var(--accent)" }} />
                        </span>
                        <span className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>{plano.vistos} de {plano.total} temas</span>
                      </span>
                    )}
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
                <p className="truncate text-sm" style={{ color: "var(--text-secondary)" }}>{titulos(pendentes)}</p>
              </>
            ) : planos.length === 0 ? (
              <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Elige lo que entra en tu parcial y armamos tu plan de estudio.</p>
            ) : (
              <>
                <p className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>{situacao}</p>
                {seguinte && (
                  <>
                    <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Próximo: {diasHasta(seguinte, hoje) === 1 ? "mañana" : fechaCorta(seguinte)} · {doSeguinte.length} {doSeguinte.length === 1 ? "tema" : "temas"}</p>
                    <p className="truncate text-sm" style={{ color: "var(--text-muted)" }}>{titulos(doSeguinte)}</p>
                  </>
                )}
              </>
            )}
            <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold" style={{ color: "var(--accent)" }}>
              Ver mi calendario <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>
        </Link>
      </SecaoDoPainel>
    </div>
  );
}
