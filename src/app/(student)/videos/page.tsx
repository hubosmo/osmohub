import type { Metadata } from "next";
import { getSessionUser } from "@/lib/auth/session";
import { listarVideos, getVideosAssistidos } from "@/lib/db/videos";
import { VideosSeguir } from "@/components/student/VideosSeguir";
import { getPosicoesDeVideo } from "@/lib/db/progresso";
import { VideosLista } from "@/components/student/VideosLista";
import { cascata } from "@/lib/motion";

export const metadata: Metadata = { title: "Videos" };

export default async function VideosPage() {
  const user = await getSessionUser();
  const [videos, asistidos, posiciones] = await Promise.all([
    listarVideos().catch(() => []),
    user ? getVideosAssistidos(user.id).catch(() => []) : [],
    user ? getPosicoesDeVideo(user.id).catch(() => ({})) : {},
  ]);

  return (
    <div className="mx-auto max-w-5xl py-4">
      <h1 className="entra mb-1 text-2xl font-bold" style={{ color: "var(--text-primary)" }}>Videos</h1>
      <p className="entra mb-6 text-sm" style={{ color: "var(--text-muted)", ...cascata(1) }}>Mira solo el video que necesitas, sin pasar por todo el tema.</p>
      {user && <VideosSeguir videos={videos} asistidos={asistidos} />}
      <VideosLista videos={videos} asistidos={asistidos} posiciones={posiciones} />
    </div>
  );
}
