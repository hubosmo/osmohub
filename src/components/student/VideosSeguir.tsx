import { Play, Route } from "lucide-react";
import { AtajoDeEstudio } from "@/components/student/AtajoDeEstudio";
import { siguienteVideo, formatarDuracao } from "@/lib/videos-ruta";
import { cascata } from "@/lib/motion";
import type { VideoItem } from "@/lib/db/videos";

// Atalho no alto de «Videos»: o próximo vídeo da ruta de estudo que o aluno ainda não assistiu
export function VideosSeguir({ videos, asistidos }: { videos: VideoItem[]; asistidos: string[] }) {
  const vistos = new Set(asistidos);
  const siguiente = siguienteVideo(videos, vistos);
  if (!siguiente) return null;

  return (
    <section aria-label="Sigue con tus videos" className="entra mb-6" style={cascata(2)}>
      <AtajoDeEstudio
        href={`/videos/${siguiente.id}`}
        icone={<Route className="h-3.5 w-3.5" aria-hidden="true" />}
        etiqueta={vistos.size > 0 ? "Sigue en la ruta" : "Empieza por aquí"}
        titulo={siguiente.titulo}
        detalle={`${siguiente.up} · ${siguiente.area}${siguiente.duracao ? ` · ${formatarDuracao(siguiente.duracao)}` : ""}`}
        accion="Ver"
        miniatura={siguiente.thumbnail ? (
          <span className="relative aspect-video w-20 shrink-0 overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] sm:w-28">
            {/* eslint-disable-next-line @next/next/no-img-element -- miniatura externa do provedor, proporção definida pelo contêiner */}
            <img src={siguiente.thumbnail} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <span className="absolute inset-0 flex items-center justify-center bg-black/15" aria-hidden="true">
              <Play className="h-4 w-4 fill-white text-white drop-shadow" />
            </span>
          </span>
        ) : undefined}
      />
    </section>
  );
}
