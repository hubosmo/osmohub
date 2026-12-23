import { CheckCircle2, PlayCircle, Route } from "lucide-react";
import Link from "next/link";
import { CapaReflexo } from "@/components/student/CapaReflexo";
import { TextoTruncado } from "@/components/student/TextoTruncado";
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
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {itens.map(({ chave, etiqueta, icone: Icone, video }, i) => {
          const pos = posiciones[video.id];
          const avance = !vistos.has(video.id) && pos && video.duracao ? Math.min(1, pos / video.duracao) : 0;
          return (
            <Link
              key={chave}
              href={`/videos/${video.id}`}
              data-som="cartao"
              className="entra group flex min-w-0 h-24 items-stretch overflow-hidden rounded-xl border border-[var(--border)] no-underline transition-all duration-150 hover:-translate-y-0.5"
              style={{ ...VIDRO_FOSCO, ...cascata(3 + i) }}
            >
              <span className="relative aspect-video h-full shrink-0 overflow-hidden">
                <PortadaMateria materia={video.area} cor="var(--accent)" centrada />
                {video.thumbnail && (
                  // eslint-disable-next-line @next/next/no-img-element -- miniatura externa do provedor, proporção definida pelo contêiner
                  <img src={video.thumbnail} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                )}
                <CapaReflexo ordem={i} />
                {avance > 0 && (
                  <span className="absolute inset-x-0 bottom-0 h-1 bg-black/50" role="progressbar" aria-label="Avance del video" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(avance * 100)}>
                    <span className="block h-full" style={{ width: `${avance * 100}%`, backgroundColor: "var(--cor-player)" }} />
                  </span>
                )}
              </span>
              <span className="flex min-w-0 flex-1 flex-col justify-center px-3.5 py-2">
                <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--accent)" }}>
                  <Icone className="h-3 w-3" aria-hidden="true" /> {etiqueta}
                </span>
                <TextoTruncado texto={video.titulo} className="mt-1 text-sm font-bold leading-snug" style={{ color: "var(--text-primary)" }} />
                <span className="mt-1 block truncate text-[11px]" style={{ color: "var(--text-muted)" }}>{video.area}{video.duracao ? ` · ${formatarDuracao(video.duracao)}` : ""}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
