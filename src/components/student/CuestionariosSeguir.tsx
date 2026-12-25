import Link from "next/link";
import { History, RotateCcw, Route } from "lucide-react";
import { CapaDeCuestionario } from "@/components/student/CapaDeCuestionario";
import { TextoTruncado } from "@/components/student/TextoTruncado";
import { CapaReflexo } from "@/components/student/CapaReflexo";
import { FileiraDeVideos } from "@/components/student/FileiraDeVideos";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { elegirSeguimiento } from "@/lib/cuestionarios-ruta";
import { PONTUACAO_APROVACAO } from "@/lib/progresso";
import { hace } from "@/lib/tempo-relativo";
import { cascata } from "@/lib/motion";
import type { Cuestionario } from "@/lib/db/cuestionarios";
import type { ResumoTentativas } from "@/lib/db/tentativas";

// «Continúa tu práctica» no alto de /cuestionarios: o último que o aluno fez, o mais recente que ainda não aprovou
// (para repasar) e o que segue na ruta. Cada card só aparece se existir; mesmo desenho de «Continúa tu estudio» em /videos.
// No celular os cards ficam em pé, com a capa em cima, e deslizam para o lado.
export function CuestionariosSeguir({ cuestionarios, resumos }: { cuestionarios: Cuestionario[]; resumos: Record<string, ResumoTentativas> }) {
  const { ultimo, repasar, siguiente } = elegirSeguimiento(cuestionarios, resumos);
  const itens = [
    ultimo && { chave: "ultimo", etiqueta: "Último hecho", icone: History, cuestionario: ultimo, detalle: `Nota ${resumos[ultimo.id].ultima} % · ${hace(resumos[ultimo.id].ultimaEm)}` },
    repasar && { chave: "repasar", etiqueta: "Para repasar", icone: RotateCcw, cuestionario: repasar, detalle: `Mejor nota ${resumos[repasar.id].melhor} % · meta ${PONTUACAO_APROVACAO} %` },
    siguiente && { chave: "siguiente", etiqueta: ultimo ? "Sigue en la ruta" : "Empieza por aquí", icone: Route, cuestionario: siguiente, detalle: `${siguiente._count.questoes} preguntas` },
  ].filter((i) => !!i);
  if (itens.length === 0) return null;

  return (
    <section aria-label="Continúa tu práctica" className="mb-6">
      <h2 className="entra mb-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)", ...cascata(2) }}>Continúa tu práctica</h2>
      <FileiraDeVideos rotulo="Continúa tu práctica" gradeNoComputador>
        {itens.map(({ chave, etiqueta, icone: Icone, cuestionario, detalle }, i) => (
          <Link
            key={chave}
            href={`/cuestionarios/${cuestionario.id}`}
            data-som="cartao"
            className="entra group flex min-w-0 flex-col overflow-hidden sm:h-24 sm:flex-row sm:items-stretch rounded-xl border border-[var(--border)] no-underline transition-all duration-150 hover:-translate-y-0.5"
            style={{ ...VIDRO_FOSCO, ...cascata(3 + i) }}
          >
            {/* Em pé (celular) a capa é 16:9, como a dos vídeos; deitado, mesma largura da capa dos cards da lista (w-24) */}
            <span className="relative flex aspect-video w-full shrink-0 items-end justify-center overflow-hidden sm:aspect-auto sm:w-24">
              <CapaDeCuestionario cuestionario={cuestionario} />
              <CapaReflexo ordem={i} />
            </span>
            <span className="flex min-w-0 flex-1 flex-col p-3 sm:justify-center sm:px-3.5 sm:py-2">
              <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--accent)" }}>
                <Icone className="h-3 w-3" aria-hidden="true" /> {etiqueta}
              </span>
              <TextoTruncado texto={cuestionario.titulo} className="mt-1 text-sm font-bold leading-snug" style={{ color: "var(--text-primary)" }} />
              <span className="mt-1 block text-[11px] sm:truncate" style={{ color: "var(--text-muted)" }}>{detalle}</span>
            </span>
          </Link>
        ))}
      </FileiraDeVideos>
    </section>
  );
}
