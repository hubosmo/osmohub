import { PlayCircle, Sparkles } from "lucide-react";
import { AbasDeVideo } from "./AbasDeVideo";
import { CollapsibleCaption } from "./CollapsibleCaption";
import { rotuloDoVideoExtra } from "@/lib/video/tipos-extra";
import { VideoAssistidoTracker } from "./VideoAssistidoTracker";
import { provedorDoVideo } from "@/lib/video/provedor";
import { sanitizarHtml } from "@/lib/sanitizar-html";
import { EstadoVazio } from "@/components/student/EstadoVazio";

type VideoProps = {
  titulo: string;
  descricao: string | null;
  legenda: string | null;
  youtube_url: string | null;
  duracao_seg: number | null;
};

function toVideoEmbed(url: string): string {
  const yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([a-zA-Z0-9_-]{11})/);
  // enablejsapi=1: permite ouvir o progresso do player (vídeo assistido, ver VideoAssistidoTracker)
  if (yt) return `https://www.youtube.com/embed/${yt[1]}?enablejsapi=1`;
  const vimeo = url.match(/(?:vimeo\.com\/(?:video\/)?|player\.vimeo\.com\/video\/)(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}?color=6C63FF&title=0&byline=0&portrait=0`;
  // Bunny Stream: o link de compartilhar (/play/) e o de incorporar (/embed/) levam ao mesmo player
  const bunny = url.match(/(?:iframe|player)\.mediadelivery\.net\/(?:embed|play)\/(\d+)\/([0-9a-fA-F-]{36})/);
  if (bunny) return `https://iframe.mediadelivery.net/embed/${bunny[1]}/${bunny[2]}?autoplay=false`;
  return url;
}

function formatDuration(seg: number) {
  const m = Math.floor(seg / 60);
  const s = seg % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

type VideoExtraProps = VideoProps & { tipo: string };

type Props = { video: VideoProps | null; extras?: VideoExtraProps[]; playerId?: string; topicoId?: string; jaAssistido?: boolean; posicaoInicial?: number };

// Texto de verdade, não só tags vazias que o editor deixa (ex.: «<p></p>»)
const temTexto = (html: string | null) => !!html && html.replace(/<[^>]*>|&nbsp;/g, "").trim().length > 0;

// Sem vídeo complementar, mostra só o player; com ele, o aluno escolhe entre as versões. O complementar sem texto
// próprio usa o do vídeo principal: em geral é o mesmo tema
export function TopicVideoSection({ video, extras = [], playerId, topicoId, jaAssistido = false, posicaoInicial = 0 }: Props) {
  const principal = <PlayerDoVideo video={video} playerId={playerId} topicoId={topicoId} jaAssistido={jaAssistido} posicaoInicial={posicaoInicial} guardarPosicao />;
  if (!video || extras.length === 0) return principal;

  return (
    <AbasDeVideo
      abas={[
        { id: "principal", rotulo: "Clase", icone: <PlayCircle className="h-4 w-4" aria-hidden="true" />, conteudo: principal },
        ...extras.map((extra) => ({
          id: extra.tipo,
          rotulo: rotuloDoVideoExtra(extra.tipo),
          icone: <Sparkles className="h-4 w-4" aria-hidden="true" />,
          destaque: true,
          conteudo: <PlayerDoVideo video={temTexto(extra.descricao) ? extra : { ...extra, descricao: video.descricao }} playerId={playerId} topicoId={topicoId} jaAssistido={jaAssistido} />,
        })),
      ]}
    />
  );
}

// Só o vídeo principal guarda e retoma a posição (os complementares são outro vídeo, a posição não serviria)
function PlayerDoVideo({ video, playerId, topicoId, jaAssistido, posicaoInicial = 0, guardarPosicao = false }: { video: VideoProps | null; playerId?: string; topicoId?: string; jaAssistido: boolean; posicaoInicial?: number; guardarPosicao?: boolean }) {
  const embedUrl = video?.youtube_url ? toVideoEmbed(video.youtube_url) : null;
  const provedor = provedorDoVideo(video?.youtube_url);

  return (
    <div className="flex flex-col gap-5">
      {video?.descricao && (
        <div
          className="rich-content text-base"
          style={{ color: "var(--text-secondary)" }}
          dangerouslySetInnerHTML={{ __html: sanitizarHtml(video.descricao) }}
        />
      )}

      {embedUrl ? (
        <div id={playerId} className="rounded-xl" style={{ border: "1px solid var(--border)", overflow: "clip" }}>
          <div className="video-aspect-box relative" style={{ aspectRatio: "16/9" }}>
            <iframe
              src={embedUrl}
              className="w-full h-full block"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              title={video?.titulo ?? "Video"}
            />
            {topicoId && provedor && <VideoAssistidoTracker topicoId={topicoId} provedor={provedor} jaAssistido={jaAssistido} posicaoInicial={posicaoInicial} guardarPosicao={guardarPosicao} duracaoSeg={video?.duracao_seg ?? null} />}
          </div>

          {video?.legenda ? (
            <CollapsibleCaption
              html={video.legenda}
              title={video.titulo}
              meta={video.duracao_seg ? formatDuration(video.duracao_seg) : undefined}
            />
          ) : (
            <div
              className="flex items-center gap-3 px-4 py-2.5"
              style={{ borderTop: "1px solid var(--border)", backgroundColor: "var(--bg-elevated)" }}
            >
              <p className="flex-1 text-xs font-semibold truncate" style={{ color: "var(--text-primary)" }}>
                {video!.titulo}
              </p>
              {video!.duracao_seg && (
                <span className="shrink-0 text-xs tabular-nums" style={{ color: "var(--text-muted)" }}>
                  {formatDuration(video!.duracao_seg)}
                </span>
              )}
            </div>
          )}
        </div>
      ) : (
        <EstadoVazio compacto selo={["muy", "pronto"]} icone={PlayCircle} texto="Video no disponible aún." />
      )}
    </div>
  );
}
