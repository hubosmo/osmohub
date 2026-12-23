import { env } from "@/lib/env";

// Link de incorporar (/embed/) ou de compartilhar (/play/) do Bunny Stream
const BUNNY_URL = /(?:iframe|player)\.mediadelivery\.net\/(?:embed|play)\/(\d+)\/([0-9a-fA-F-]{36})/;

export function parseBunnyUrl(url: string | null | undefined): { libraryId: string; videoId: string } | null {
  const m = url?.match(BUNNY_URL);
  return m ? { libraryId: m[1], videoId: m[2] } : null;
}

// A capa que o Bunny gera fica no domínio de entrega da biblioteca (ex.: vz-xxxx.b-cdn.net).
// Sem `arquivo`, é o quadro automático (thumbnail.jpg); a capa enviada pelo admin tem nome próprio (thumbnail_xxxx.jpg)
export function bunnyThumbnailUrl(videoId: string, arquivo = "thumbnail.jpg"): string | null {
  const host = env.BUNNY_CDN_HOSTNAME?.replace(/^https?:\/\//, "").replace(/\/+$/, "");
  return host ? `https://${host}/${videoId}/${arquivo}` : null;
}

export type InfoBunny = { duracao: number | null; capa: string | null };

// Duração (segundos) e endereço da capa do vídeo, consultados na API do Bunny (chave só no servidor).
// Sem chave ou se a consulta falhar, os dois vêm null.
export async function fetchBunnyInfo(libraryId: string, videoId: string): Promise<InfoBunny> {
  const key = env.BUNNY_STREAM_API_KEY;
  if (!key) return { duracao: null, capa: null };
  try {
    const res = await fetch(`https://video.bunnycdn.com/library/${libraryId}/videos/${videoId}`, {
      headers: { AccessKey: key, accept: "application/json" },
      cache: "no-store",
    });
    if (!res.ok) return { duracao: null, capa: null };
    const data = (await res.json()) as { length?: number; thumbnailFileName?: string };
    const arquivo = typeof data.thumbnailFileName === "string" && /^[\w.-]+$/.test(data.thumbnailFileName) ? data.thumbnailFileName : null;
    return {
      duracao: typeof data.length === "number" && data.length > 0 ? Math.round(data.length) : null,
      capa: arquivo ? bunnyThumbnailUrl(videoId, arquivo) : null,
    };
  } catch {
    return { duracao: null, capa: null };
  }
}

// Só a duração (vídeos complementares)
export async function fetchBunnyDuration(libraryId: string, videoId: string): Promise<number | null> {
  return (await fetchBunnyInfo(libraryId, videoId)).duracao;
}
