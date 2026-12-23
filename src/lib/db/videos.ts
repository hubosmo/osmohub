import { prisma } from "@/lib/db/prisma";
import { CAMPOS_FUNDO } from "@/lib/db/cursos";
import { provedorDoVideo } from "@/lib/video/provedor";
import { resolveVideoThumbnail } from "@/lib/video/thumbnail";

// Seção «Videos» do aluno: o vídeo principal de cada tema publicado, sem passar pela página do tema.
// Só entra tema com vídeo ligado e com um link de um provedor que o player reconhece.
const TEMA_VISIVEL = {
  publicado: true,
  video_ativo: true,
  video: { isNot: null },
  area: { publicado: true, disciplina: { publicado: true, curso: { publicado: true } } },
} as const;

const SELECT_AREA = {
  slug: true,
  nome: true,
  cor_destaque: true,
  ordem: true,
  disciplina: {
    select: {
      slug: true,
      nome: true,
      cor_destaque: true,
      ordem: true,
      curso: { select: { slug: true, nome: true, cor_destaque: true, ordem: true } },
    },
  },
} as const;

type AreaLinha = {
  slug: string; nome: string; cor_destaque: string | null; ordem: number;
  disciplina: { slug: string; nome: string; cor_destaque: string | null; ordem: number; curso: { slug: string; nome: string; cor_destaque: string | null; ordem: number } };
};

function origem(topico: { slug: string; titulo: string; ordem: number }, area: AreaLinha) {
  const { disciplina } = area;
  const { curso } = disciplina;
  return {
    id: "",
    tema: topico.titulo,
    path: `/cursos/${curso.slug}/${disciplina.slug}/${area.slug}/${topico.slug}`,
    curso: curso.nome,
    up: disciplina.nome,
    upSlug: disciplina.slug,
    area: area.nome,
    // A cor mais específica vale, como nas páginas de conteúdo
    cor: area.cor_destaque ?? disciplina.cor_destaque ?? curso.cor_destaque,
    // Posição na estrutura (curso, UP, matéria, tema): a «ruta» de estudo
    ordemRuta: [curso.ordem, disciplina.ordem, area.ordem, topico.ordem],
  };
}

export type VideoItem = ReturnType<typeof origem> & {
  titulo: string;
  duracao: number | null;
  thumbnail: string | null;
  extras: number;
};

export async function listarVideos(): Promise<VideoItem[]> {
  const temas = await prisma.topico.findMany({
    where: TEMA_VISIVEL,
    select: {
      id: true,
      slug: true,
      titulo: true,
      ordem: true,
      video: { select: { titulo: true, youtube_url: true, duracao_seg: true, thumbnail_url: true } },
      _count: { select: { videos_extras: true } },
      area: { select: SELECT_AREA },
    },
  });

  const validos = temas.flatMap((t) => (t.video && provedorDoVideo(t.video.youtube_url) !== null ? [{ ...t, video: t.video }] : []));
  // A capa vem da gravada no vídeo ou do próprio link (Bunny, YouTube, Vimeo), como na página do tema
  return Promise.all(validos.map(async (t): Promise<VideoItem> => ({
    ...origem(t, t.area),
    id: t.id,
    titulo: t.video.titulo,
    duracao: t.video.duracao_seg,
    thumbnail: await resolveVideoThumbnail(t.video.youtube_url, t.video.thumbnail_url),
    extras: t._count.videos_extras,
  })));
}

// O vídeo de um tema para a página própria do player: o principal e os complementares
export async function getVideoDoTema(topicoId: string) {
  const t = await prisma.topico.findFirst({
    where: { id: topicoId, ...TEMA_VISIVEL },
    select: {
      id: true,
      slug: true,
      titulo: true,
      ordem: true,
      video: { select: { titulo: true, descricao: true, legenda: true, youtube_url: true, duracao_seg: true } },
      videos_extras: {
        orderBy: { tipo: "asc" },
        select: { tipo: true, titulo: true, descricao: true, legenda: true, youtube_url: true, duracao_seg: true },
      },
      // Mesmos fundos das páginas do curso e da matéria: o do curso embaixo e o da matéria por cima
      area: {
        select: {
          ...SELECT_AREA,
          ...CAMPOS_FUNDO,
          disciplina: {
            select: {
              ...SELECT_AREA.disciplina.select,
              curso: { select: { ...SELECT_AREA.disciplina.select.curso.select, ...CAMPOS_FUNDO } },
            },
          },
        },
      },
    },
  });
  if (!t?.video || provedorDoVideo(t.video.youtube_url) === null) return null;
  return { ...origem(t, t.area), id: t.id, video: t.video, extras: t.videos_extras, fundoCurso: t.area.disciplina.curso, fundoArea: t.area };
}

// Temas cujo vídeo o aluno já assistiu (a mesma marca da página do tema)
export async function getVideosAssistidos(usuarioId: string): Promise<string[]> {
  const linhas = await prisma.progressoTopico.findMany({
    where: { usuario_id: usuarioId, video_assistido: true },
    select: { topico_id: true },
  });
  return linhas.map((l) => l.topico_id);
}
