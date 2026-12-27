import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { BookOpen, ChevronLeft, SkipForward } from "lucide-react";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth/session";
import { getVideoDoTema, getVideosAssistidos, listarVideos } from "@/lib/db/videos";
import { getProgressoTopico } from "@/lib/db/progresso";
import { siguienteVideo, formatarDuracao } from "@/lib/videos-ruta";
import { TopicVideoSection } from "@/components/student/TopicVideoSection";
import { CorDoCurso } from "@/components/student/CorDoCurso";
import { FundoDeTela } from "@/components/student/FundoDeTela";
import { cascata } from "@/lib/motion";
import { estadoDeAcesso } from "@/lib/auth/acceso-contenido";
import { ContenidoBloqueado } from "@/components/student/prueba/ContenidoBloqueado";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const item = z.string().uuid().safeParse(id).success ? await getVideoDoTema(id).catch(() => null) : null;
  return { title: item ? item.video.titulo : "Videos" };
}

// Página própria do vídeo de um tema: o player sozinho, com atalhos para o tema completo e para o próximo vídeo
export default async function VideoPage({ params }: PageProps) {
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();

  const item = await getVideoDoTema(id);
  if (!item) notFound();

  const acesso = await estadoDeAcesso([item.path.split("/")[2]]);
  if (acesso.modo === "bloqueado") return <ContenidoBloqueado motivo={acesso.motivo} />;

  const user = await getSessionUser();
  const [progresso, videos, asistidos] = await Promise.all([
    user ? getProgressoTopico(user.id, id).catch(() => null) : null,
    listarVideos().catch(() => []),
    user ? getVideosAssistidos(user.id).catch(() => []) : [],
  ]);
  const siguiente = siguienteVideo(videos, new Set(asistidos), id);

  return (
    <div className="mx-auto max-w-4xl py-4">
      <CorDoCurso cor={item.cor} nome={item.area} />
      {/* Fundo da matéria (e do curso), como nas páginas de conteúdo; sem eles continua o fundo do sistema */}
      <FundoDeTela fundo={item.fundoCurso} classe="fundo-curso" />
      <FundoDeTela fundo={item.fundoArea} classe="fundo-area" />
      <Link href="/videos" className="breadcrumb-link mb-4 inline-flex items-center gap-1 text-sm">
        <ChevronLeft className="h-4 w-4" /> Videos
      </Link>
      <h1 className="entra mb-1 text-2xl font-bold" style={{ color: "var(--text-primary)" }}>{item.video.titulo}</h1>
      <p className="mb-6 text-sm" style={{ color: "var(--text-muted)" }}>
        {item.up} · {item.area}{item.video.duracao_seg ? ` · ${formatarDuracao(item.video.duracao_seg)}` : ""}
      </p>

      <div className="entra" style={cascata(1)}>
        <TopicVideoSection video={item.video} extras={item.extras} playerId="video-player" topicoId={item.id} jaAssistido={progresso?.videoAssistido ?? false} posicaoInicial={progresso?.videoPosicaoSeg ?? 0} />
      </div>

      <div className="entra mt-6 flex flex-wrap items-center gap-3" style={cascata(2)}>
        <Link href={item.path} data-som="clique" className="btn-capa inline-flex items-center gap-2 rounded-full border border-[var(--accent)] px-5 py-2 text-xs font-bold text-[var(--accent)] no-underline">
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" /> Ver el tema completo
        </Link>
        {siguiente && (
          <Link href={`/videos/${siguiente.id}`} data-som="clique" title={siguiente.titulo} className="btn-capa inline-flex max-w-full items-center gap-2 rounded-full px-5 py-2 text-xs font-bold text-white no-underline" style={{ backgroundColor: "var(--accent)" }}>
            <SkipForward className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">Siguiente video</span>
          </Link>
        )}
      </div>
    </div>
  );
}
