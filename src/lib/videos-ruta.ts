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

export type ResumoUp = {
  slug: string;
  nome: string;
  total: number;
  vistos: number;
  duracao: number;
  thumbnail: string | null;
  materias: { nome: string; cor: string | null }[];
};

// Um resumo por UP (na ordem da ruta) para os cards de /videos; a capa é a do primeiro vídeo ainda não visto
export function agruparPorUp(videos: VideoItem[], asistidos: ReadonlySet<string>): ResumoUp[] {
  const porUp = new Map<string, VideoItem[]>();
  for (const v of ordenarVideosPorRuta(videos)) porUp.set(v.upSlug, [...(porUp.get(v.upSlug) ?? []), v]);
  return [...porUp].map(([slug, lista]) => {
    const materias = new Map<string, string | null>();
    for (const v of lista) if (!materias.has(v.area)) materias.set(v.area, v.cor);
    const capa = lista.find((v) => !asistidos.has(v.id) && v.thumbnail) ?? lista.find((v) => v.thumbnail);
    return {
      slug,
      nome: lista[0].up,
      total: lista.length,
      vistos: lista.filter((v) => asistidos.has(v.id)).length,
      duracao: lista.reduce((s, v) => s + (v.duracao ?? 0), 0),
      thumbnail: capa?.thumbnail ?? null,
      materias: [...materias].map(([nome, cor]) => ({ nome, cor })),
    };
  });
}
