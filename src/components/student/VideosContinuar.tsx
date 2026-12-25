import { CheckCircle2, PlayCircle, Route } from "lucide-react";
import Link from "next/link";
import { CapaReflexo } from "@/components/student/CapaReflexo";
import { TextoTruncado } from "@/components/student/TextoTruncado";
import { FileiraDeVideos } from "@/components/student/FileiraDeVideos";
import { PortadaMateria } from "@/components/student/PortadaMateria";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { formatarDuracao, siguienteVideo } from "@/lib/videos-ruta";
import { cascata } from "@/lib/motion";
import type { VideoItem } from "@/lib/db/videos";

type Props = {
  videos: VideoItem[];
  asistidos: string[];
  posiciones: Record<string, number>;
  seguirId: string | null;
  ultimoId: string | null;
};

// «Continúa tu estudio» no alto de /videos: o que ficou pela metade, o último terminado e o próximo da ruta.
// Cada card só aparece se existir; sem nenhum (aluno novo), aparece só «Empieza por aquí».
// No celular os cards são em pé, como os das fileiras de baixo, e deslizam para o lado.
export function VideosContinuar({ videos, asistidos, posiciones, seguirId, ultimoId }: Props) {
  const vistos = new Set(asistidos);
  const porId = new Map(videos.map((v) => [v.id, v]));
  const seguir = seguirId ? porId.get(seguirId) ?? null : null;
  const ultimo = ultimoId ? porId.get(ultimoId) ?? null : null;
  // O próximo da ruta não repete o que já está em «Seguir viendo»
  const siguiente = siguienteVideo(videos, seguir ? new Set([...vistos, seguir.id]) : vistos);

  const itens = [
    seguir && { chave: "seguir", etiqueta: "Seguir viendo", icone: PlayCircle, video: seguir },
    ultimo && { chave: "ultimo", etiqueta: "Último visto", icone: CheckCircle2, video: ultimo },
    siguiente && { chave: "siguiente", etiqueta: vistos.size > 0 ? "Sigue en la ruta" : "Empieza por aquí", icone: Route, video: siguiente },
  ].filter((i) => !!i);
  if (itens.length === 0) return null;

  return (
    <section aria-label="Continúa tu estudio" className="mb-8">
      <h2 className="entra mb-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)", ...cascata(2) }}>Continúa tu estudio</h2>
      <FileiraDeVideos rotulo="Continúa tu estudio" gradeNoComputador>
        {itens.map(({ chave, etiqueta, icone: Icone, video }, i) => {
          const pos = posiciones[video.id];
          const avance = !vistos.has(video.id) && pos && video.duracao ? Math.min(1, pos / video.duracao) : 0;
          return (
            <Link
              key={chave}
              href={`/videos/${video.id}`}
              data-som="cartao"
              className="entra group flex min-w-0 flex-col overflow-hidden sm:h-24 sm:flex-row sm:items-stretch rounded-xl border border-[var(--border)] no-underline transition-all duration-150 hover:-translate-y-0.5"
              style={{ ...VIDRO_FOSCO, ...cascata(3 + i) }}
            >
              <span className="relative block aspect-video w-full shrink-0 overflow-hidden sm:h-full sm:w-auto">
                <PortadaMateria materia={video.area} cor="var(--accent)" centrada />
                {video.thumbnail && (
                  // eslint-disable-next-line @next/next/no-img-element -- miniatura externa do provedor, proporção definida pelo contêiner
                  <img src={video.thumbnail} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                )}
                <CapaReflexo ordem={i} />
                {video.duracao ? (
                  <span className="absolute bottom-1.5 right-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-white sm:hidden">{formatarDuracao(video.duracao)}</span>
                ) : null}
                {avance > 0 && (
                  <span className="absolute inset-x-0 bottom-0 h-1 bg-black/50" role="progressbar" aria-label="Avance del video" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(avance * 100)}>
                    <span className="block h-full" style={{ width: `${avance * 100}%`, backgroundColor: "var(--cor-player)" }} />
                  </span>
                )}
              </span>
              <span className="flex min-w-0 flex-1 flex-col p-3 sm:justify-center sm:px-3.5 sm:py-2">
                <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--accent)" }}>
                  <Icone className="h-3 w-3" aria-hidden="true" /> {etiqueta}
                </span>
                <TextoTruncado texto={video.titulo} className="mt-1 text-sm font-bold leading-snug" style={{ color: "var(--text-primary)" }} />
                <span className="mt-1 block truncate text-[11px]" style={{ color: "var(--text-muted)" }}>{video.area}{video.duracao ? <span className="hidden sm:inline"> · {formatarDuracao(video.duracao)}</span> : null}</span>
              </span>
            </Link>
          );
        })}
      </FileiraDeVideos>
    </section>
  );
}
