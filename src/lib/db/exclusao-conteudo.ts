import { prisma } from "@/lib/db/prisma";

// Exclusão em cascata da árvore de conteúdo (curso → disciplina → área → tópico).
// O banco não apaga em cascata entre os níveis (as chaves são RESTRICT): o vídeo, o artigo e o progresso dos
// alunos bloqueiam a exclusão do tópico, e cada nível bloqueia a do nível de cima. Aqui tudo sai numa transação
// só, de baixo para cima: ou apaga tudo, ou nada.
// O que já tem ON DELETE CASCADE no banco (atlas, tabelas, vínculos com quiz e modelo 3D, itens do Mi plan)
// sai junto com o tópico; novedades ficam sem tema (SET NULL). Quizzes e modelos 3D continuam na biblioteca.

export type NivelConteudo = "curso" | "disciplina" | "area" | "topico";

export interface ResumoExclusao {
  nome: string;
  disciplinas: number;
  areas: number;
  topicos: number;
  videos: number;
  artigos: number;
  imagens: number;
  tabelas: number;
  // Alunos que já têm progresso em algum tema que será apagado (o progresso some junto)
  alunosComProgresso: number;
  // Sem nada dentro: basta a confirmação simples, sem digitar o nome
  vazio: boolean;
}

interface Arvore {
  nome: string;
  // Para onde voltar no admin depois de apagar (o nível de cima)
  destino: string;
  cursoIds: string[];
  disciplinaIds: string[];
  areaIds: string[];
  topicoIds: string[];
}

async function arvoreAbaixo(nivel: NivelConteudo, id: string): Promise<Arvore | null> {
  if (nivel === "topico") {
    const t = await prisma.topico.findUnique({ where: { id }, select: { titulo: true, area_id: true } });
    if (!t) return null;
    return { nome: t.titulo, destino: `/admin/content?area=${t.area_id}`, cursoIds: [], disciplinaIds: [], areaIds: [], topicoIds: [id] };
  }
  if (nivel === "area") {
    const a = await prisma.area.findUnique({
      where: { id },
      select: { nome: true, disciplina_id: true, topicos: { select: { id: true } } },
    });
    if (!a) return null;
    return {
      nome: a.nome, destino: `/admin/content?disciplina=${a.disciplina_id}`,
      cursoIds: [], disciplinaIds: [], areaIds: [id], topicoIds: a.topicos.map((t) => t.id),
    };
  }
  if (nivel === "disciplina") {
    const d = await prisma.disciplina.findUnique({
      where: { id },
      select: { nome: true, curso_id: true, areas: { select: { id: true, topicos: { select: { id: true } } } } },
    });
    if (!d) return null;
    return {
      nome: d.nome, destino: `/admin/content?curso=${d.curso_id}`,
      cursoIds: [], disciplinaIds: [id], areaIds: d.areas.map((a) => a.id),
      topicoIds: d.areas.flatMap((a) => a.topicos.map((t) => t.id)),
    };
  }
  const c = await prisma.curso.findUnique({
    where: { id },
    select: {
      nome: true,
      disciplinas: { select: { id: true, areas: { select: { id: true, topicos: { select: { id: true } } } } } },
    },
  });
  if (!c) return null;
  const areas = c.disciplinas.flatMap((d) => d.areas);
  return {
    nome: c.nome, destino: "/admin/content",
    cursoIds: [id], disciplinaIds: c.disciplinas.map((d) => d.id), areaIds: areas.map((a) => a.id),
    topicoIds: areas.flatMap((a) => a.topicos.map((t) => t.id)),
  };
}

export async function resumoExclusao(nivel: NivelConteudo, id: string): Promise<ResumoExclusao | null> {
  const arvore = await arvoreAbaixo(nivel, id);
  if (!arvore) return null;
  const topicos = { topico_id: { in: arvore.topicoIds } };
  const [videos, artigos, imagens, tabelas, progresso] = await Promise.all([
    prisma.video.count({ where: topicos }),
    prisma.artigo.count({ where: topicos }),
    prisma.imagemTopico.count({ where: topicos }),
    prisma.tabelaTopico.count({ where: topicos }),
    prisma.progressoTopico.findMany({ where: topicos, distinct: ["usuario_id"], select: { usuario_id: true } }),
  ]);
  // Contagens só do que está abaixo do item (ele mesmo não entra)
  const disciplinas = nivel === "curso" ? arvore.disciplinaIds.length : 0;
  const areas = nivel === "curso" || nivel === "disciplina" ? arvore.areaIds.length : 0;
  const temas = nivel === "topico" ? 0 : arvore.topicoIds.length;
  return {
    nome: arvore.nome,
    disciplinas,
    areas,
    topicos: temas,
    videos,
    artigos,
    imagens,
    tabelas,
    alunosComProgresso: progresso.length,
    vazio: disciplinas + areas + temas + videos + artigos + imagens + tabelas + progresso.length === 0,
  };
}

// Apaga o item e tudo abaixo dele. Devolve as pastas das capas apagadas no Storage (para limpar os arquivos)
// e o destino no admin.
export async function excluirConteudo(
  nivel: NivelConteudo,
  id: string,
): Promise<{ destino: string; capas: { pasta: string; ids: string[] }[] } | null> {
  const arvore = await arvoreAbaixo(nivel, id);
  if (!arvore) return null;
  const { cursoIds, disciplinaIds, areaIds, topicoIds } = arvore;
  const topicos = { topico_id: { in: topicoIds } };

  await prisma.$transaction([
    // "Continuar donde lo dejaste" apontaria para um tema que não existe mais
    prisma.user.updateMany({ where: { ultimo_topico_id: { in: topicoIds } }, data: { ultimo_topico_id: null } }),
    prisma.progressoTopico.deleteMany({ where: topicos }),
    prisma.topicoSimulacao.deleteMany({ where: topicos }),
    prisma.video.deleteMany({ where: topicos }),
    prisma.videoExtra.deleteMany({ where: topicos }),
    prisma.artigo.deleteMany({ where: topicos }),
    prisma.topico.deleteMany({ where: { id: { in: topicoIds } } }),
    prisma.area.deleteMany({ where: { id: { in: areaIds } } }),
    prisma.disciplina.deleteMany({ where: { id: { in: disciplinaIds } } }),
    prisma.curso.deleteMany({ where: { id: { in: cursoIds } } }),
  ]);

  return {
    destino: arvore.destino,
    capas: [
      { pasta: "cursos", ids: cursoIds },
      { pasta: "disciplinas", ids: disciplinaIds },
      { pasta: "areas", ids: areaIds },
    ],
  };
}
