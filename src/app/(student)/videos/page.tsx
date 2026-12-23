import type { Metadata } from "next";
import { getSessionUser } from "@/lib/auth/session";
import { listarVideos, getVideosAssistidos } from "@/lib/db/videos";
import { getAtividadeDeVideo, getPosicoesDeVideo } from "@/lib/db/progresso";
import { VideosContinuar } from "@/components/student/VideosContinuar";
import { VideosInicio } from "@/components/student/VideosInicio";
import { agruparPorUp } from "@/lib/videos-ruta";
import { TituloDePagina } from "@/components/student/TituloDePagina";
import { cascata } from "@/lib/motion";

export const metadata: Metadata = { title: "Videos" };

export default async function VideosPage() {
  const user = await getSessionUser();
  const [videos, asistidos, posiciones, atividade] = await Promise.all([
    listarVideos().catch(() => []),
    user ? getVideosAssistidos(user.id).catch(() => []) : [],
    user ? getPosicoesDeVideo(user.id).catch(() => ({})) : {},
    user ? getAtividadeDeVideo(user.id).catch(() => ({ seguirId: null, ultimoId: null })) : { seguirId: null, ultimoId: null },
  ]);
  const ups = agruparPorUp(videos, new Set(asistidos));

  return (
    <div className="mx-auto max-w-5xl py-4">
      <TituloDePagina cima="estudia con" baixo="nuestros videos" simples="Videos" className="mb-2" />
      <p className="entra mb-6 text-sm" style={{ color: "var(--text-muted)", ...cascata(1) }}>Mira solo el video que necesitas, sin pasar por todo el tema.</p>
      {user && <VideosContinuar videos={videos} asistidos={asistidos} posiciones={posiciones} seguirId={atividade.seguirId} ultimoId={atividade.ultimoId} />}
      <VideosInicio videos={videos} ups={ups} asistidos={asistidos} posiciones={posiciones} />
    </div>
  );
}
