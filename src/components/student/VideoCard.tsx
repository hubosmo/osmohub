import Link from "next/link";
import { CheckCircle2, Play } from "lucide-react";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { TextoTruncado } from "@/components/student/TextoTruncado";
import { PortadaMateria } from "@/components/student/PortadaMateria";
import { corValida } from "@/lib/brand";
import { corLegivel } from "@/lib/cor";
import { cascata } from "@/lib/motion";
import { formatarDuracao } from "@/lib/videos-ruta";
import type { VideoItem } from "@/lib/db/videos";

// Card de um vídeo na lista: miniatura (ou a arte da matéria), duração, marca de «visto» e a origem do tema
export function VideoCard({ video, visto, posicion, ordem }: { video: VideoItem; visto: boolean; posicion?: number; ordem: number }) {
  const escolhida = corValida(video.cor);
  const cor = escolhida ? corLegivel(escolhida) : "var(--accent)";
  // O tema costuma ter o mesmo nome do vídeo: aí a linha mostra a matéria, para não repetir
  // Fração já vista de um vídeo que ficou pela metade (a barra fininha no pé da miniatura, na cor da marca como a do player e a do tema)
  const avance = !visto && posicion && video.duracao ? Math.min(1, posicion / video.duracao) : 0;
  const linha = video.tema === video.titulo ? video.area : video.tema;

  return (
    <Link
      href={`/videos/${video.id}`}
      data-som="cartao"
      className="entra group flex flex-col overflow-hidden rounded-xl border border-[var(--border)] no-underline transition-all duration-150 hover:-translate-y-0.5"
      style={{ ...VIDRO_FOSCO, ...cascata(ordem) }}
    >
      <div className="relative aspect-video w-full overflow-hidden">
        {/* A arte da matéria fica por baixo: aparece se não há miniatura ou se o provedor ainda não a gerou */}
        <PortadaMateria materia={video.area} cor={cor} centrada />
        {video.thumbnail && (
          // eslint-disable-next-line @next/next/no-img-element -- miniatura externa do provedor, proporção definida pelo contêiner
          <img src={video.thumbnail} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
        )}
        <span className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true">
          <Play className="h-9 w-9 fill-white text-white" />
        </span>
        {video.duracao ? (
          <span className="absolute bottom-1.5 right-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-white">{formatarDuracao(video.duracao)}</span>
        ) : null}
        {avance > 0 && (
          <span className="absolute inset-x-0 bottom-0 h-1 bg-black/50" role="progressbar" aria-label="Avance del video" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(avance * 100)}>
            <span className="block h-full" style={{ width: `${avance * 100}%`, backgroundColor: "var(--cor-player)" }} />
          </span>
        )}
        {visto && (
          <span className="absolute left-1.5 top-1.5 flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-bold text-white">
            <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> Visto
          </span>
        )}
      </div>
      <div className="min-w-0 p-3">
        <p className="truncate text-[11px]" style={{ color: "var(--text-muted)" }}>{linha}{video.extras > 0 ? ` · +${video.extras} extra${video.extras !== 1 ? "s" : ""}` : ""}</p>
        <TextoTruncado texto={video.titulo} className="mt-0.5 text-sm font-bold leading-snug" style={{ color: "var(--text-primary)" }} />
      </div>
    </Link>
  );
}
