"use client";

import { useState } from "react";
import { PlayCircle, Search } from "lucide-react";
import { EstadoVazio } from "@/components/student/EstadoVazio";
import { VideoCard } from "@/components/student/VideoCard";
import { VideoUpCard } from "@/components/student/VideoUpCard";
import { cascata } from "@/lib/motion";
import { ordenarVideosPorRuta, type ResumoUp } from "@/lib/videos-ruta";
import type { VideoItem } from "@/lib/db/videos";

// Quanto de busca aparece de uma vez; refinar o termo mostra o resto
const LIMITE_BUSCA = 24;

// Busca e cards de UP de /videos. Sem busca, um card por UP (a lista fica dentro dela); com busca, os vídeos de todas as UPs.
export function VideosInicio({ videos, ups, asistidos, posiciones }: { videos: VideoItem[]; ups: ResumoUp[]; asistidos: string[]; posiciones: Record<string, number> }) {
  const [busca, setBusca] = useState("");
  const vistos = new Set(asistidos);
  const termo = busca.trim().toLowerCase();
  const achados = termo
    ? ordenarVideosPorRuta(videos).filter((v) => v.titulo.toLowerCase().includes(termo) || v.tema.toLowerCase().includes(termo) || v.area.toLowerCase().includes(termo))
    : [];

  if (videos.length === 0) {
    return <EstadoVazio selo={["muy", "pronto"]} icone={PlayCircle} texto="Estamos preparando los videos para que los mires sin pasar por todo el tema." />;
  }

  return (
    <>
      <label className="busca-campo canto-pilula entra mb-6 flex items-center gap-3 rounded-lg px-4" style={{ backgroundColor: "var(--bg-surface)", ...cascata(1) }}>
        <Search className="pointer-events-none h-4 w-4 shrink-0" />
        <input
          type="text"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar video o tema en todas las unidades..."
          aria-label="Buscar video o tema"
          className="min-w-0 flex-1 bg-transparent py-2.5 text-sm outline-none"
          style={{ color: "var(--text-primary)" }}
        />
      </label>

      {termo ? (
        achados.length === 0 ? (
          <EstadoVazio selo={["sin", "resultados"]} icone={Search} texto="No encontramos videos con esa búsqueda." />
        ) : (
          <section aria-label="Resultados de la búsqueda" aria-live="polite">
            <h2 className="mb-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
              {achados.length} resultado{achados.length !== 1 ? "s" : ""}{achados.length > LIMITE_BUSCA ? ` · mostrando ${LIMITE_BUSCA}` : ""}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {achados.slice(0, LIMITE_BUSCA).map((v, i) => <VideoCard key={v.id} video={v} visto={vistos.has(v.id)} posicion={posiciones[v.id]} ordem={i} />)}
            </div>
          </section>
        )
      ) : (
        <section aria-label="Videos por unidad">
          <h2 className="entra mb-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)", ...cascata(5) }}>Por unidad</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ups.map((up, i) => <VideoUpCard key={up.slug} up={up} ordem={6 + i} />)}
          </div>
        </section>
      )}
    </>
  );
}
