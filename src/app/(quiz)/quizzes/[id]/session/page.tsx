import { notFound } from "next/navigation";
import { getQuizParaSessao } from "@/lib/db/quizzes";
import { getMateriasDosQuizzes } from "@/lib/db/materias";
import { QuizPlayer } from "@/components/student/QuizPlayer";
import { safeInternalPath } from "@/lib/safe-redirect";
import { cursosDosQuizzes } from "@/lib/db/prueba";
import { estadoDeAcesso } from "@/lib/auth/acceso-contenido";
import { ContenidoBloqueado } from "@/components/student/prueba/ContenidoBloqueado";
import { FOLGA_DO_CUESTIONARIO_SEG } from "@/lib/prueba";

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ back?: string; time?: string; exclude?: string; attempts?: string }>;
}

export default async function QuizSessionPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { back, time, exclude, attempts } = await searchParams;

  const quiz = await getQuizParaSessao(id);

  if (!quiz || quiz.questoes.length === 0) notFound();

  const acesso = await estadoDeAcesso(await cursosDosQuizzes([id]), FOLGA_DO_CUESTIONARIO_SEG);
  if (acesso.modo === "bloqueado") return <ContenidoBloqueado motivo={acesso.motivo} />;

  const materia = (await getMateriasDosQuizzes([id])).get(id)?.[0];
  const backUrl = safeInternalPath(back, "/cursos");
  const initialTime     = time     ? parseInt(time)     : undefined;
  const initialExclude  = exclude  ? exclude.split("|") : undefined;
  const initialAttempts = attempts ? parseInt(attempts) : undefined;

  return (
    <QuizPlayer
      quiz={{ ...quiz, questoes: quiz.questoes.map((q) => ({ ...q, materia })) }}
      backUrl={backUrl}
      initialTime={initialTime}
      initialExclude={initialExclude}
      initialAttempts={initialAttempts}
    />
  );
}
