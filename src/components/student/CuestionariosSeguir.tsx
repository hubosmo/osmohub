import { History, Route } from "lucide-react";
import { AtajoDeEstudio } from "@/components/student/AtajoDeEstudio";
import { elegirSeguimiento } from "@/lib/cuestionarios-ruta";
import { hace } from "@/lib/tempo-relativo";
import { cascata } from "@/lib/motion";
import type { Cuestionario } from "@/lib/db/cuestionarios";
import type { ResumoTentativas } from "@/lib/db/tentativas";

const origem = (c: Cuestionario) => (c.temas[0] ? `${c.temas[0].up} · ${c.temas[0].area} · ` : "");

// Dois atalhos no alto de «Cuestionarios»: o último que o aluno fez (para repetir) e o que segue na ruta de estudo
export function CuestionariosSeguir({ cuestionarios, resumos }: { cuestionarios: Cuestionario[]; resumos: Record<string, ResumoTentativas> }) {
  const { ultimo, siguiente } = elegirSeguimiento(cuestionarios, resumos);
  if (!ultimo && !siguiente) return null;

  return (
    <section aria-label="Sigue con tus cuestionarios" className="entra mb-6 grid gap-3 sm:grid-cols-2" style={cascata(2)}>
      {ultimo && (
        <AtajoDeEstudio
          href={`/cuestionarios/${ultimo.id}`}
          icone={<History className="h-3.5 w-3.5" aria-hidden="true" />}
          etiqueta="Tu último cuestionario"
          titulo={ultimo.titulo}
          detalle={`${origem(ultimo)}Nota ${resumos[ultimo.id].ultima} % · ${hace(resumos[ultimo.id].ultimaEm)}`}
          accion="Repetir"
        />
      )}
      {siguiente && (
        <AtajoDeEstudio
          href={`/cuestionarios/${siguiente.id}`}
          icone={<Route className="h-3.5 w-3.5" aria-hidden="true" />}
          etiqueta={ultimo ? "Sigue en la ruta" : "Empieza por aquí"}
          titulo={siguiente.titulo}
          detalle={`${origem(siguiente)}${siguiente._count.questoes} preguntas`}
          accion="Empezar"
        />
      )}
    </section>
  );
}
