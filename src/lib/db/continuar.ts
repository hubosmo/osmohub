import { prisma } from "@/lib/db/prisma";
import { getUltimoTopico } from "@/lib/db/topicos";
import { getPartesDosTopicos } from "@/lib/db/progresso";
import { calcularStatusTopico, partesDoTopico, resumoProgresso, type ProgressoContinuar, type StatusTopico } from "@/lib/progresso";

// Último tema visto mais o progresso do aluno na UP dele
export async function getContinuarEstudio(userId: string) {
  const ultimo = await getUltimoTopico(userId);
  if (!ultimo) return null;
  const progresso = await getProgressoContinuar(userId, ultimo.topicoId, ultimo.path).catch(() => undefined);
  return { ...ultimo, progresso };
}

async function getProgressoContinuar(userId: string, topicoId: string, path: string): Promise<ProgressoContinuar> {
  const temas = await prisma.topico.findMany({
    where: {
      publicado: true,
      area: { publicado: true, disciplina: { areas: { some: { topicos: { some: { id: topicoId } } } } } },
    },
    orderBy: [{ area: { ordem: "asc" } }, { ordem: "asc" }],
    select: { id: true, slug: true, titulo: true, area: { select: { slug: true } } },
  });

  const partes = await getPartesDosTopicos(userId, temas.map((t) => t.id));
  const status: Record<string, StatusTopico | null> = {};
  for (const [id, p] of Object.entries(partes)) status[id] = calcularStatusTopico(p);

  const { completos, total } = resumoProgresso(temas, status);
  const atual = status[topicoId] ?? null;

  // Próximo pendente depois do tema atual; se não houver, o primeiro pendente da UP
  const posicao = temas.findIndex((t) => t.id === topicoId);
  const emOrdem = [...temas.slice(posicao + 1), ...temas.slice(0, Math.max(posicao, 0))];
  const proximo = atual === "completa" ? emOrdem.find((t) => status[t.id] && status[t.id] !== "completa") : undefined;
  const base = path.split("/").slice(0, 4).join("/"); // /cursos/{curso}/{disciplina}

  return {
    status: atual,
    falta: partes[topicoId] ? partesDoTopico(partes[topicoId]).filter((x) => !x.feita).map((x) => x.texto) : [],
    completos,
    total,
    siguiente: proximo ? { titulo: proximo.titulo, path: `${base}/${proximo.area.slug}/${proximo.slug}` } : null,
  };
}

// Para quem ainda não abriu nenhum tema: o primeiro publicado, na ordem em que a plataforma é percorrida,
// no mesmo formato do card de continuar
export async function getPrimerTema() {
  const publicado = { publicado: true, area: { publicado: true, disciplina: { publicado: true, curso: { publicado: true } } } };
  const t = await prisma.topico.findFirst({
    where: publicado,
    orderBy: [
      { area: { disciplina: { curso: { ordem: "asc" } } } },
      { area: { disciplina: { ordem: "asc" } } },
      { area: { ordem: "asc" } },
      { ordem: "asc" },
    ],
    select: {
      id: true,
      slug: true,
      titulo: true,
      descricao_curta: true,
      video_ativo: true,
      artigo_ativo: true,
      video: { select: { id: true } },
      artigo: { select: { id: true } },
      quizzes: { where: { quiz: { publicado: true } }, select: { quiz_id: true }, take: 1 },
      area: {
        select: {
          slug: true,
          nome: true,
          capa_url: true,
          capa_url_light: true,
          disciplina: { select: { id: true, slug: true, nome: true, curso: { select: { slug: true, nome: true } } } },
        },
      },
    },
  });
  if (!t) return null;

  const { area } = t;
  const { disciplina } = area;
  const total = await prisma.topico.count({ where: { publicado: true, area: { publicado: true, disciplina_id: disciplina.id } } });
  const inicio = [
    t.video_ativo && t.video ? "video" : null,
    t.artigo_ativo && t.artigo ? "artículo" : null,
    t.quizzes.length > 0 ? "cuestionario" : null,
  ].filter((x) => x !== null);

  return {
    topicoId: t.id,
    path: `/cursos/${disciplina.curso.slug}/${disciplina.slug}/${area.slug}/${t.slug}`,
    titulo: t.titulo,
    descricao: t.descricao_curta ?? null,
    areaNome: area.nome,
    disciplinaNome: disciplina.nome,
    cursoNome: disciplina.curso.nome,
    thumbnail: area.capa_url,
    thumbnailLight: area.capa_url_light,
    totalTopicos: total,
    inicio,
    progresso: { status: null, falta: [], completos: 0, total, siguiente: null },
  };
}
