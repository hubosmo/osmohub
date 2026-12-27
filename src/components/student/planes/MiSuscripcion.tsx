import { CalendarCheck, Lock, Sparkles } from "lucide-react";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { formatarVencimento } from "@/lib/accesos";
import { cascata } from "@/lib/motion";
import { CuentaRegresiva } from "./CuentaRegresiva";

export type AccesoDelAlumno = { curso: string; nome: string; capa: string | null; venceEm: Date; dias: number };

interface Props {
  accesos: AccesoDelAlumno[];
  // Só quando a prova está ligada e o aluno nunca teve acesso
  prueba: { restante: number } | null;
  pruebaTerminada: boolean;
}

const moldura = "entra rounded-2xl border p-4";

// «Tu suscripción»: o que o aluno tem hoje, antes do que ele pode comprar
export function MiSuscripcion({ accesos, prueba, pruebaTerminada }: Props) {
  if (prueba) return <CuentaRegresiva inicial={prueba.restante} />;

  if (accesos.length === 0) {
    const Icone = pruebaTerminada ? Lock : Sparkles;
    return (
      <div className={`${moldura} flex items-center gap-3 border-[var(--border)]`} style={VIDRO_FOSCO}>
        <Icone className="h-6 w-6 shrink-0 text-[var(--accent)]" aria-hidden="true" />
        <p className="text-sm" style={{ color: "var(--text-primary)" }}>
          {pruebaTerminada ? "Tu prueba gratuita terminó. Arma tu plan para seguir estudiando." : "Todavía no tienes un plan activo."}
        </p>
      </div>
    );
  }

  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {accesos.map((a, i) => {
        const vigente = a.dias > 0;
        const cor = vigente ? "var(--success)" : "var(--error)";
        return (
          <li key={a.curso} className={`${moldura} flex items-center gap-3`} style={{ ...VIDRO_FOSCO, borderColor: `color-mix(in srgb, ${cor} 55%, var(--border))`, ...cascata(i + 1) }}>
            {a.capa ? (
              // eslint-disable-next-line @next/next/no-img-element -- capa externa (Supabase Storage) com tamanho fixo
              <img src={a.capa} alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover" />
            ) : (
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-elevated)]">
                <CalendarCheck className="h-6 w-6" style={{ color: cor }} aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-sm font-bold" style={{ color: "var(--text-primary)" }}>{a.nome}</p>
              <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: cor }}>{vigente ? "Activo" : "Vencido"}</p>
              <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                {vigente ? `Hasta el ${formatarVencimento(a.venceEm)} · ${a.dias} ${a.dias === 1 ? "día" : "días"}` : `Venció el ${formatarVencimento(a.venceEm)}`}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
