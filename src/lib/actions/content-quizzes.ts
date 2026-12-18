"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { requireAdmin } from "@/lib/auth/admin";
import { normalizarTermo } from "@/lib/termo";
import { apagarImagensSemUso } from "@/lib/storage/limpar-imagem";

function revalidate() {
  revalidatePath("/admin/quizzes", "layout");
  revalidatePath("/admin/content", "layout");
}

// ── Quiz ───────────────────────────────────────────────

export async function criarQuiz(fd: FormData) {
  await requireAdmin();
  const titulo = (fd.get("titulo") as string | null)?.trim();
  if (!titulo) throw new Error("Título obrigatório");

  const quiz = await prisma.quiz.create({
    data: { titulo },
  });
  revalidate();
  return quiz.id;
}

export async function atualizarQuiz(quizId: string, fd: FormData) {
  await requireAdmin();
  const titulo = (fd.get("titulo") as string | null)?.trim();
  const descricao = (fd.get("descricao") as string | null)?.trim() || null;
  const capa_url = (fd.get("capa_url") as string | null)?.trim() || null;
  const publicado = fd.get("publicado") === "on";

  const antes = await prisma.quiz.findUnique({ where: { id: quizId }, select: { capa_url: true } });
  await prisma.quiz.update({
    where: { id: quizId },
    data: { titulo: titulo ?? undefined, descricao, capa_url, publicado },
  });
  await apagarImagensSemUso([antes?.capa_url]);
  revalidate();
  revalidatePath(`/admin/quizzes/${quizId}`);
}

// Botão «Visible / Oculto» no painel do tema: é o mesmo «Publicado» do questionário (vale para todos os temas)
export async function alternarPublicacaoQuiz(quizId: string, publicado: boolean) {
  await requireAdmin();
  await prisma.quiz.update({ where: { id: quizId }, data: { publicado } });
  revalidate();
  revalidatePath(`/admin/quizzes/${quizId}`);
}

export async function deletarQuiz(quizId: string) {
  await requireAdmin();
  const antes = await prisma.quiz.findUnique({
    where: { id: quizId },
    select: { capa_url: true, questoes: { select: { imagem_url: true, opcoes: { select: { imagem_url: true } } } } },
  });
  await prisma.quiz.delete({ where: { id: quizId } });
  await apagarImagensSemUso([
    antes?.capa_url,
    ...(antes?.questoes.flatMap((q) => [q.imagem_url, ...q.opcoes.map((o) => o.imagem_url)]) ?? []),
  ]);
  revalidatePath("/admin/quizzes");
}

// ── Questão ────────────────────────────────────────────

export async function criarQuestao(quizId: string, fd: FormData) {
  await requireAdmin();
  const enunciado = (fd.get("enunciado") as string | null)?.trim();
  if (!enunciado) throw new Error("Enunciado obrigatório");

  const tipo = (fd.get("tipo") as string) || "MULTIPLA_ESCOLHA";
  const imagem_url = (fd.get("imagem_url") as string | null)?.trim() || null;

  // Empurra todas as questões existentes para abrir espaço no início
  await prisma.questao.updateMany({
    where: { quiz_id: quizId },
    data: { ordem: { increment: 1 } },
  });

  const questao = await prisma.questao.create({
    data: {
      quiz_id: quizId,
      enunciado,
      tipo: tipo as "MULTIPLA_ESCOLHA" | "VERDADEIRO_FALSO" | "ESCOLHA_IMAGEM",
      imagem_url,
      ordem: 0,
    },
  });

  // Para VERDADEIRO_FALSO cria as opções automaticamente
  if (tipo === "VERDADEIRO_FALSO") {
    await prisma.opcao.createMany({
      data: [
        { questao_id: questao.id, texto: "Verdadero", correta: false, ordem: 0 },
        { questao_id: questao.id, texto: "Falso", correta: false, ordem: 1 },
      ],
    });
  }

  revalidatePath(`/admin/quizzes/${quizId}`);
  return questao.id;
}

export async function atualizarQuestao(questaoId: string, quizId: string, fd: FormData) {
  await requireAdmin();
  const enunciado = (fd.get("enunciado") as string | null)?.trim();
  const explicacao = (fd.get("explicacao") as string | null)?.trim() || null;
  const imagem_url = (fd.get("imagem_url") as string | null)?.trim() || null;
  const termo = normalizarTermo(fd.get("termo") as string | null);

  const antes = await prisma.questao.findUnique({ where: { id: questaoId }, select: { imagem_url: true } });
  await prisma.questao.update({
    where: { id: questaoId },
    data: { enunciado: enunciado ?? undefined, explicacao, imagem_url, termo },
  });
  await apagarImagensSemUso([antes?.imagem_url]);
  revalidatePath(`/admin/quizzes/${quizId}`);
}

export async function deletarQuestao(questaoId: string, quizId: string) {
  await requireAdmin();
  const antes = await prisma.questao.findUnique({
    where: { id: questaoId },
    select: { imagem_url: true, opcoes: { select: { imagem_url: true } } },
  });
  await prisma.questao.delete({ where: { id: questaoId } });
  await apagarImagensSemUso([antes?.imagem_url, ...(antes?.opcoes.map((o) => o.imagem_url) ?? [])]);
  revalidatePath(`/admin/quizzes/${quizId}`);
}

export async function reordenarQuestoes(quizId: string, ids: string[]) {
  await requireAdmin();
  await Promise.all(
    ids.map((id, ordem) => prisma.questao.update({ where: { id }, data: { ordem } }))
  );
  revalidatePath(`/admin/quizzes/${quizId}`);
}

// ── Opção ──────────────────────────────────────────────

export async function criarOpcao(questaoId: string, quizId: string, fd: FormData) {
  await requireAdmin();
  const texto = (fd.get("texto") as string | null)?.trim() || "";
  const imagem_url = (fd.get("imagem_url") as string | null)?.trim() || null;
  const correta = fd.get("correta") === "on";

  const last = await prisma.opcao.findFirst({
    where: { questao_id: questaoId },
    orderBy: { ordem: "desc" },
    select: { ordem: true },
  });

  await prisma.opcao.create({
    data: {
      questao_id: questaoId,
      texto,
      imagem_url,
      correta,
      ordem: (last?.ordem ?? -1) + 1,
    },
  });
  revalidatePath(`/admin/quizzes/${quizId}`);
}

export async function atualizarOpcao(opcaoId: string, quizId: string, fd: FormData) {
  await requireAdmin();
  const texto = (fd.get("texto") as string | null)?.trim() || "";
  const imagem_url = (fd.get("imagem_url") as string | null)?.trim() || null;
  const correta = fd.get("correta") === "on";

  const antes = await prisma.opcao.findUnique({ where: { id: opcaoId }, select: { imagem_url: true } });
  await prisma.opcao.update({
    where: { id: opcaoId },
    data: { texto, imagem_url, correta },
  });
  await apagarImagensSemUso([antes?.imagem_url]);
  revalidatePath(`/admin/quizzes/${quizId}`);
}

export async function marcarOpcaoCorreta(opcaoId: string, questaoId: string, quizId: string) {
  await requireAdmin();
  // Desmarca todas e marca só essa
  await prisma.opcao.updateMany({
    where: { questao_id: questaoId },
    data: { correta: false },
  });
  await prisma.opcao.update({
    where: { id: opcaoId },
    data: { correta: true },
  });
  revalidatePath(`/admin/quizzes/${quizId}`);
}

export async function deletarOpcao(opcaoId: string, quizId: string) {
  await requireAdmin();
  const antes = await prisma.opcao.findUnique({ where: { id: opcaoId }, select: { imagem_url: true } });
  await prisma.opcao.delete({ where: { id: opcaoId } });
  await apagarImagensSemUso([antes?.imagem_url]);
  revalidatePath(`/admin/quizzes/${quizId}`);
}

// ── Vínculo Tópico ↔ Quiz ──────────────────────────────

export async function vincularQuizAoTopico(topicoId: string, fd: FormData) {
  await requireAdmin();
  const quizId = fd.get("quizId") as string;
  if (!quizId) return;

  const last = await prisma.topicoQuiz.findFirst({
    where: { topico_id: topicoId },
    orderBy: { ordem: "desc" },
    select: { ordem: true },
  });

  await prisma.topicoQuiz.upsert({
    where: { topico_id_quiz_id: { topico_id: topicoId, quiz_id: quizId } },
    create: { topico_id: topicoId, quiz_id: quizId, ordem: (last?.ordem ?? -1) + 1 },
    update: {},
  });
  revalidatePath("/admin/content");
}

export async function desvincularQuizDoTopico(topicoId: string, quizId: string) {
  await requireAdmin();
  await prisma.topicoQuiz.delete({
    where: { topico_id_quiz_id: { topico_id: topicoId, quiz_id: quizId } },
  });
  revalidatePath("/admin/content");
}
