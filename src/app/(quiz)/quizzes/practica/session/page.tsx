import { redirect } from "next/navigation";
import { listarCuestionarios, getPreguntasDePractica } from "@/lib/db/cuestionarios";
import { getMateriasDosQuizzes } from "@/lib/db/materias";
import { filtrarPorTema } from "@/lib/practica";
import { QuizPlayer } from "@/components/student/QuizPlayer";

interface Props {
  searchParams: Promise<{ curso?: string; up?: string; materia?: string | string[]; n?: string; time?: string }>;
}

// Sessão de «Arma tu práctica»: junta as perguntas dos questionários do recorte. Não grava tentativa.
export default async function PracticaSessionPage({ searchParams }: Props) {
  const { curso = "", up = "", materia, n, time } = await searchParams;
  const materias = materia === undefined ? [] : [materia].flat();

  const elegidos = filtrarPorTema(await listarCuestionarios(), { curso, up, materias });
  const ids = elegidos.map((c) => c.id);
  const [preguntas, porQuiz] = await Promise.all([getPreguntasDePractica(ids), getMateriasDosQuizzes(ids)]);
  if (preguntas.length === 0) redirect("/cuestionarios");

  // Questionário ligado a várias matérias: vale a que está no recorte
  const questoes = preguntas.map(({ quiz_id, ...q }) => {
    const opcoes = porQuiz.get(quiz_id) ?? [];
    return { ...q, materia: opcoes.find((m) => materias.includes(m.nome)) ?? opcoes[0] };
  });

  const cantidad = Number(n);
  const titulo = ["Práctica", up, ...materias].filter(Boolean).join(" · ");

  return (
    <QuizPlayer
      quiz={{ id: "practica", titulo, capa_url: null, questoes }}
      backUrl="/cuestionarios"
      initialTime={Number(time) || 10}
      maxPreguntas={cantidad > 0 ? cantidad : questoes.length}
      practica
    />
  );
}
