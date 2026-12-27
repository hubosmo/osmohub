import { prisma } from "@/lib/db/prisma";
import { DIAS_DE_PRUEBA, PAUSA_MAXIMA_SEG, PRUEBAS_POR_RED, SEGUNDOS_DE_PRUEBA } from "@/lib/prueba";

// `chave` e `red` chegam como HMAC: a tabela não guarda e-mail nem IP
export type QuemProva = { chave: string; usuarioId: string; aparelho: string | null; red: string | null; desechable: boolean };

const DIA_MS = 24 * 60 * 60 * 1000;

export async function accesosDoCorreo(email: string): Promise<{ curso: string; venceEm: Date }[]> {
  const linhas = await prisma.acceso.findMany({ where: { email }, select: { vence_em: true, curso: { select: { slug: true } } } });
  return linhas.map((a) => ({ curso: a.curso.slug, venceEm: a.vence_em }));
}

// Cria a prova na primeira vez. E-mail descartável ou rede com provas demais já nasce gasta
async function garantirPrueba({ chave, usuarioId, aparelho, red, desechable }: QuemProva): Promise<void> {
  if (await prisma.prueba.findUnique({ where: { chave }, select: { chave: true } })) return;
  const daRede = red ? await prisma.prueba.count({ where: { red, criado_em: { gt: new Date(Date.now() - DIA_MS) } } }) : 0;
  const gasta = desechable || daRede >= PRUEBAS_POR_RED;
  await prisma.prueba.createMany({
    data: [{ chave, usuario_id: usuarioId, aparelho, red, segundos_usados: gasta ? SEGUNDOS_DE_PRUEBA : 0 }],
    skipDuplicates: true,
  });
}

// Segundos que restam (negativo = já passou). Vale a prova mais gasta entre as do mesmo e-mail, conta e aparelho
export async function segundosDePrueba(quem: QuemProva, agora = new Date()): Promise<number> {
  await garantirPrueba(quem);
  const provas = await prisma.prueba.findMany({
    where: { OR: [{ chave: quem.chave }, { usuario_id: quem.usuarioId }, ...(quem.aparelho ? [{ aparelho: quem.aparelho }] : [])] },
    select: { segundos_usados: true, criado_em: true },
  });
  const usados = Math.max(0, ...provas.map((p) => p.segundos_usados));
  const inicio = Math.min(agora.getTime(), ...provas.map((p) => p.criado_em.getTime()));
  const porPrazo = Math.floor((inicio + DIAS_DE_PRUEBA * DIA_MS - agora.getTime()) / 1000);
  return Math.min(SEGUNDOS_DE_PRUEBA - usados, porPrazo);
}

// Soma o tempo desde o pulso anterior. Numa só instrução: duas abas não contam em dobro
export async function contarPulso(quem: QuemProva, agora = new Date()): Promise<void> {
  await garantirPrueba(quem);
  await prisma.$executeRaw`
    UPDATE pruebas SET
      segundos_usados = segundos_usados + CASE
        WHEN ultimo_pulso IS NOT NULL AND ${agora}::timestamp - ultimo_pulso BETWEEN interval '0 second' AND make_interval(secs => ${PAUSA_MAXIMA_SEG})
        THEN round(extract(epoch FROM ${agora}::timestamp - ultimo_pulso))::int ELSE 0 END,
      ultimo_pulso = ${agora}::timestamp,
      aparelho = coalesce(aparelho, ${quem.aparelho}),
      usuario_id = ${quem.usuarioId}
    WHERE chave = ${quem.chave}`;
}

export async function cursosDosTopicos(ids: string[]): Promise<string[]> {
  const temas = await prisma.topico.findMany({
    where: { id: { in: ids } },
    select: { area: { select: { disciplina: { select: { curso: { select: { slug: true } } } } } } },
  });
  return [...new Set(temas.map((t) => t.area.disciplina.curso.slug))];
}

export async function cursosDosQuizzes(ids: string[]): Promise<string[]> {
  const ligacoes = await prisma.topicoQuiz.findMany({ where: { quiz_id: { in: ids } }, select: { topico_id: true } });
  return cursosDosTopicos(ligacoes.map((l) => l.topico_id));
}

// Liberações e renovações dos últimos 14 dias que ainda valem: são as que merecem parabéns
export async function accesosRecientes(email: string, agora = new Date()): Promise<{ curso: string; nome: string; venceEm: Date }[]> {
  const linhas = await prisma.acceso.findMany({
    where: { email, vence_em: { gt: agora }, atualizado_em: { gt: new Date(agora.getTime() - 14 * DIA_MS) } },
    select: { vence_em: true, curso: { select: { slug: true, nome: true } } },
    orderBy: { curso: { ordem: "asc" } },
  });
  return linhas.map((a) => ({ curso: a.curso.slug, nome: a.curso.nome, venceEm: a.vence_em }));
}
