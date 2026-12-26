import { diasHasta, fechaCorta, type Evento } from "@/lib/calendario";
import type { Plano } from "@/lib/plano-estudo";

const titulos = (temas: { titulo: string }[]) => temas.slice(0, 2).map((t) => t.titulo).join(" · ");
const semRepetir = <T extends { id: string }>(temas: T[]) => [...new Map(temas.map((t) => [t.id, t])).values()];

// Lado do plano no card do painel: o que toca hoje (ou o próximo dia de estudo) e o progresso do parcial mais perto
export function PlanoNoCard({ hoje, futuras, planos }: { hoje: string; futuras: Evento[]; planos: Record<string, Plano> }) {
  const lista = Object.values(planos);
  const deHoje = semRepetir(lista.flatMap((p) => (p.hoje.tipo === "estudio" ? p.hoje.temas : [])));
  const pendentes = deHoje.filter((t) => !t.completo);
  const situacao = deHoje.length ? "¡Listo por hoy!" : lista.some((p) => p.hoje.tipo === "libre") ? "Hoy es día libre" : lista.some((p) => p.hoje.tipo === "repaso") ? "Hoy toca repasar" : "Hoy no tienes temas en tu plan";
  const seguinte = lista.flatMap((p) => p.proximos.slice(0, 1)).map((d) => d.fecha).sort()[0];
  const doSeguinte = semRepetir(lista.flatMap((p) => p.proximos.filter((d) => d.fecha === seguinte).flatMap((d) => d.temas)));
  const prova = futuras.find((e) => planos[e.id]?.total);
  const plano = prova ? planos[prova.id] : null;

  return (
    <>
      <p className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>
        {pendentes.length > 0 ? `Hoy te toca: ${pendentes.length} ${pendentes.length === 1 ? "tema" : "temas"}` : situacao}
      </p>
      {pendentes.length > 0 ? (
        <p className="truncate text-sm" style={{ color: "var(--text-secondary)" }}>{titulos(pendentes)}</p>
      ) : seguinte ? (
        <p className="truncate text-sm" style={{ color: "var(--text-secondary)" }}>
          Próximo: {diasHasta(seguinte, hoje) === 1 ? "mañana" : fechaCorta(seguinte)} · {titulos(doSeguinte)}
        </p>
      ) : null}
      {prova && plano && (
        <span className="mt-1.5 flex items-center gap-2">
          <span className="h-1.5 flex-1 overflow-hidden rounded-full" style={{ backgroundColor: "var(--bg-elevated)" }}>
            <span className="barra-enche block h-full rounded-full" style={{ width: `${(plano.vistos / plano.total) * 100}%`, backgroundColor: "var(--accent)" }} />
          </span>
          <span className="shrink-0 text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>{plano.vistos} de {plano.total} temas</span>
        </span>
      )}
    </>
  );
}
