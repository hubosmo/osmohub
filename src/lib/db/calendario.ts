import { prisma } from "@/lib/db/prisma";
import { montarPartes } from "@/lib/db/progresso";
import { calcularStatusTopico } from "@/lib/progresso";
import { hojeEnArgentina, MAXIMO_EVENTOS, tipoDoEvento, type DadosEvento, type Evento } from "@/lib/calendario";
import { calcularPlano, type Plano, type TemaDoPlano } from "@/lib/plano-estudo";

export type CursoComUps = { id: string; nome: string; ups: { id: string; nome: string; areas: string[] }[] };

export async function listarEventos(userId: string): Promise<Evento[]> {
  const linhas = await prisma.eventoEstudio.findMany({ where: { usuario_id: userId }, orderBy: [{ fecha: "asc" }, { hora: "asc" }] });
  return linhas.map((l) => ({
    id: l.id, tipo: tipoDoEvento(l.tipo).id, titulo: l.titulo, fecha: l.fecha, hora: l.hora,
    upIds: l.up_ids, diasSemana: l.dias_semana, enfasis: l.enfasis ?? [], criadoEm: hojeEnArgentina(l.criado_em),
  }));
}

// Cria ou altera (sempre filtrando pelo dono). false: não existe, ou passou do limite
export async function gravarEvento(userId: string, dados: DadosEvento, id: string | null): Promise<boolean> {
  const campos = { tipo: dados.tipo, titulo: dados.titulo, fecha: dados.fecha, hora: dados.hora, up_ids: dados.upIds, dias_semana: dados.diasSemana, enfasis: dados.enfasis };
  if (id) return (await prisma.eventoEstudio.updateMany({ where: { id, usuario_id: userId }, data: campos })).count > 0;
  if ((await prisma.eventoEstudio.count({ where: { usuario_id: userId } })) >= MAXIMO_EVENTOS) return false;
  await prisma.eventoEstudio.create({ data: { ...campos, usuario_id: userId } });
  return true;
}

export async function apagarEvento(userId: string, id: string): Promise<void> {
  await prisma.eventoEstudio.deleteMany({ where: { id, usuario_id: userId } });
}

export async function listarCursosComUps(): Promise<CursoComUps[]> {
  const cursos = await prisma.curso.findMany({
    where: { publicado: true },
    orderBy: [{ ordem: "asc" }, { nome: "asc" }],
    select: { id: true, nome: true, disciplinas: {
      where: { publicado: true }, orderBy: [{ ordem: "asc" }, { nome: "asc" }],
      select: { id: true, nome: true, areas: { where: { publicado: true }, orderBy: [{ ordem: "asc" }, { nome: "asc" }], select: { nome: true } } },
    } },
  });
  return cursos.map((c) => ({ id: c.id, nome: c.nome, ups: c.disciplinas.map((d) => ({ id: d.id, nome: d.nome, areas: d.areas.map((a) => a.nome) })) })).filter((c) => c.ups.length);
}

// Temas publicados das UPs, na ordem do curso, com a mesma regra de «tema completo» da página do tema.
// Tema sem nada mensurável fica de fora: nunca poderia ser marcado como visto.
export async function getTemasDasUps(userId: string, upIds: string[], hoje: string): Promise<(Omit<TemaDoPlano, "enfase"> & { upId: string; area: string })[]> {
  if (!upIds.length) return [];
  const ups = await prisma.disciplina.findMany({
    where: { id: { in: upIds }, publicado: true, curso: { publicado: true } },
    orderBy: [{ curso: { ordem: "asc" } }, { ordem: "asc" }, { nome: "asc" }],
    select: {
      id: true, slug: true, nome: true, curso: { select: { slug: true } },
      areas: {
        where: { publicado: true },
        orderBy: [{ ordem: "asc" }, { nome: "asc" }],
        select: {
          slug: true,
          nome: true,
          topicos: {
            where: { publicado: true },
            orderBy: { ordem: "asc" },
            select: {
              id: true, slug: true, titulo: true, video_ativo: true, video: { select: { youtube_url: true } }, artigo_ativo: true,
              artigo: { select: { id: true } }, quizzes: { select: { quiz: { select: { id: true, publicado: true } } } },
            },
          },
        },
      },
    },
  });
  const temas = ups.flatMap((u) => u.areas.flatMap((a) => a.topicos.map((t) => ({ ...t, up: u, area: a.nome, path: `/cursos/${u.curso.slug}/${u.slug}/${a.slug}/${t.slug}` }))));
  const ids = temas.map((t) => t.id);
  const [progresso, tentativas] = await Promise.all([
    prisma.progressoTopico.findMany({ where: { usuario_id: userId, topico_id: { in: ids } }, select: { topico_id: true, video_assistido: true, artigo_lido: true, atualizado_em: true } }),
    prisma.tentativaQuiz.findMany({
      where: { usuario_id: userId, quiz_id: { in: temas.flatMap((t) => t.quizzes.map((q) => q.quiz.id)) } },
      select: { quiz_id: true, pontuacao: true, criado_em: true },
    }),
  ]);

  const melhor = new Map<string, number>();
  for (const t of tentativas) melhor.set(t.quiz_id, Math.max(melhor.get(t.quiz_id) ?? 0, t.pontuacao));
  const mexidosHoje = new Set(progresso.filter((p) => hojeEnArgentina(p.atualizado_em) === hoje).map((p) => p.topico_id));
  const quizzesDeHoje = new Set(tentativas.filter((t) => hojeEnArgentina(t.criado_em) === hoje).map((t) => t.quiz_id));
  const partes = montarPartes(
    temas,
    new Set(progresso.filter((p) => p.artigo_lido).map((p) => p.topico_id)),
    new Set(progresso.filter((p) => p.video_assistido).map((p) => p.topico_id)),
    melhor,
  );

  return temas.flatMap((t) => {
    const status = calcularStatusTopico(partes[t.id]);
    if (!status) return [];
    const completo = status === "completa";
    const completoHoje = completo && (mexidosHoje.has(t.id) || t.quizzes.some((q) => quizzesDeHoje.has(q.quiz.id)));
    return [{ id: t.id, titulo: t.titulo, up: t.up.nome, upId: t.up.id, area: t.area, path: t.path, completo, completoHoje }];
  });
}

// Datas do aluno e o plano de cada parcial que ainda vem (página do calendário e aviso do painel)
export async function carregarPlanos(userId: string, hoje: string): Promise<{ eventos: Evento[]; planos: Record<string, Plano> }> {
  const eventos = await listarEventos(userId);
  const comPlano = eventos.filter((e) => e.upIds.length && e.fecha >= hoje);
  const temas = await getTemasDasUps(userId, [...new Set(comPlano.flatMap((e) => e.upIds))], hoje);
  const planos: Record<string, Plano> = {};
  for (const e of comPlano) {
    const doParcial = temas.filter((t) => e.upIds.includes(t.upId)).map((t) => ({ ...t, enfase: e.enfasis.includes(t.area) }));
    planos[e.id] = calcularPlano(e, doParcial, hoje);
  }
  return { eventos, planos };
}

// O que as telas do calendário e dos planos precisam
export async function carregarCalendario(userId: string, hoje: string) {
  const [planos, cursos] = await Promise.all([carregarPlanos(userId, hoje), listarCursosComUps()]);
  return { ...planos, cursos };
}
