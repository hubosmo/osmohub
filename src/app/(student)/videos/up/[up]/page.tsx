import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getSessionUser } from "@/lib/auth/session";
import { listarVideos, getVideosAssistidos } from "@/lib/db/videos";
import { getPosicoesDeVideo } from "@/lib/db/progresso";
import { VideosLista } from "@/components/student/VideosLista";
import { cascata } from "@/lib/motion";

interface PageProps {
  params: Promise<{ up: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { up } = await params;
  const nome = (await listarVideos().catch(() => [])).find((v) => v.upSlug === up)?.up;
  return { title: nome ? `Videos · ${nome}` : "Videos" };
}

// Os vídeos de uma UP, agrupados por matéria, com os filtros de matéria e estado e a busca
export default async function VideosDeUpPage({ params }: PageProps) {
  const { up } = await params;
  const user = await getSessionUser();
  const [todos, asistidos, posiciones] = await Promise.all([
    listarVideos().catch(() => []),
    user ? getVideosAssistidos(user.id).catch(() => []) : [],
    user ? getPosicoesDeVideo(user.id).catch(() => ({})) : {},
  ]);
  const videos = todos.filter((v) => v.upSlug === up);
  if (videos.length === 0) notFound();

  return (
    <div className="mx-auto max-w-5xl py-4">
      <Link href="/videos" className="entra mb-3 inline-flex items-center gap-1 text-xs font-semibold no-underline" style={{ color: "var(--text-muted)" }}>
        <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" /> Videos
      </Link>
      <h1 className="entra mb-1 text-2xl font-bold" style={{ color: "var(--text-primary)", ...cascata(1) }}>{videos[0].up}</h1>
      <p className="entra mb-6 text-sm" style={{ color: "var(--text-muted)", ...cascata(2) }}>{videos.length} video{videos.length !== 1 ? "s" : ""} de esta unidad, por materia.</p>
      <VideosLista videos={videos} asistidos={asistidos} posiciones={posiciones} />
    </div>
  );
}
