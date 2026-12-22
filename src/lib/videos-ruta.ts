import { compararRuta } from "@/lib/ruta";
import type { VideoItem } from "@/lib/db/videos";

// «Ruta» de videos: a ordem da estrutura (curso, UP, matéria, tema)
export function ordenarVideosPorRuta(videos: VideoItem[]): VideoItem[] {
  return [...videos].sort((a, b) => compararRuta(a.ordemRuta, b.ordemRuta) || a.titulo.localeCompare(b.titulo, "es", { numeric: true }));
}

// O vídeo que segue na ruta depois de `id` (ou o primeiro): o primeiro ainda não assistido; se não houver depois, volta ao começo
export function siguienteVideo(videos: VideoItem[], asistidos: ReadonlySet<string>, id?: string): VideoItem | null {
  const ruta = ordenarVideosPorRuta(videos);
  const desde = id ? ruta.findIndex((v) => v.id === id) + 1 : 0;
  const candidatos = [...ruta.slice(desde), ...ruta.slice(0, desde)].filter((v) => v.id !== id);
  return candidatos.find((v) => !asistidos.has(v.id)) ?? null;
}

export function formatarDuracao(seg: number): string {
  const h = Math.floor(seg / 3600);
  const m = Math.floor((seg % 3600) / 60);
  const s = seg % 60;
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}`;
}

// «2 h 15 min» para somas de vários vídeos
export function duracaoTotal(seg: number): string {
  const h = Math.floor(seg / 3600);
  const m = Math.round((seg % 3600) / 60);
  return h > 0 ? `${h} h ${m} min` : `${m} min`;
}
