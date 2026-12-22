import Link from "next/link";
import { History, Route } from "lucide-react";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { elegirSeguimiento } from "@/lib/cuestionarios-ruta";
import { hace } from "@/lib/tempo-relativo";
import { cascata } from "@/lib/motion";
import type { Cuestionario } from "@/lib/db/cuestionarios";
import type { ResumoTentativas } from "@/lib/db/tentativas";

// Dois atalhos no alto de «Cuestionarios»: o último que o aluno fez (para repetir) e o que segue na ruta de estudo
export function CuestionariosSeguir({ cuestionarios, resumos }: { cuestionarios: Cuestionario[]; resumos: Record<string, ResumoTentativas> }) {
  const { ultimo, siguiente } = elegirSeguimiento(cuestionarios, resumos);
  if (!ultimo && !siguiente) return null;

  return (
    <section aria-label="Sigue con tus cuestionarios" className="entra mb-6 grid gap-3 sm:grid-cols-2" style={cascata(2)}>
      {ultimo && (
        <Atajo
          icone={<History className="h-3.5 w-3.5" aria-hidden="true" />}
          etiqueta="Tu último cuestionario"
          cuestionario={ultimo}
          detalle={`Nota ${resumos[ultimo.id].ultima} % · ${hace(resumos[ultimo.id].ultimaEm)}`}
          accion="Repetir"
        />
      )}
      {siguiente && (
        <Atajo
          icone={<Route className="h-3.5 w-3.5" aria-hidden="true" />}
          etiqueta={ultimo ? "Sigue en la ruta" : "Empieza por aquí"}
          cuestionario={siguiente}
          detalle={`${siguiente._count.questoes} preguntas`}
          accion="Empezar"
        />
      )}
    </section>
  );
}

function Atajo({ icone, etiqueta, cuestionario, detalle, accion }: { icone: React.ReactNode; etiqueta: string; cuestionario: Cuestionario; detalle: string; accion: string }) {
  const tema = cuestionario.temas[0];
  return (
    <Link
      href={`/cuestionarios/${cuestionario.id}`}
      data-som="cartao"
      className="group flex items-center gap-3 rounded-xl border border-[var(--border)] px-4 py-3 no-underline transition-transform duration-200 motion-safe:hover:-translate-y-0.5"
      style={VIDRO_FOSCO}
    >
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--accent)" }}>{icone}{etiqueta}</p>
        <p className="mt-1 truncate text-sm font-bold" style={{ color: "var(--text-primary)" }}>{cuestionario.titulo}</p>
        <p className="truncate text-[11px]" style={{ color: "var(--text-muted)" }}>{tema ? `${tema.up} · ${tema.area} · ` : ""}{detalle}</p>
      </div>
      <span className="btn-capa shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold text-white" style={{ backgroundColor: "var(--accent)" }}>{accion}</span>
    </Link>
  );
}
