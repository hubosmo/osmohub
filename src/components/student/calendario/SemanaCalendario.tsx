import { DIAS_SEMANA, diaDaSemana, somarDias, type Evento } from "@/lib/calendario";

// No celular: os próximos 7 dias, a partir de hoje; o mês inteiro abre por baixo
export function SemanaCalendario({ hoje, eventos, onDia }: { hoje: string; eventos: Evento[]; onDia: (fecha: string) => void }) {
  return (
    <div className="grid grid-cols-7 gap-1 text-center">
      {Array.from({ length: 7 }, (_, i) => {
        const fecha = somarDias(hoje, i);
        const doDia = eventos.filter((e) => e.fecha === fecha);
        const dia = Number(fecha.slice(8));
        return (
          <div key={fecha} className="flex flex-col items-center gap-1">
            <span className="text-[11px] font-semibold uppercase" style={{ color: "var(--text-muted)" }}>{DIAS_SEMANA[diaDaSemana(fecha)]}</span>
            <button
              type="button" onClick={() => onDia(fecha)}
              aria-label={`${dia}${doDia.length ? `: ${doDia.map((e) => e.titulo).join(", ")}` : ", agregar fecha"}`}
              className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border text-sm leading-none"
              style={{ borderColor: i === 0 ? "var(--accent)" : "transparent", backgroundColor: doDia.length ? "var(--bg-elevated)" : undefined, color: "var(--text-primary)", fontWeight: doDia.length ? 700 : 400 }}
            >
              {dia}
              {doDia.length > 0 && <span className="absolute bottom-1.5 h-1 w-1 rounded-full" style={{ backgroundColor: "var(--accent)" }} />}
            </button>
          </div>
        );
      })}
    </div>
  );
}
