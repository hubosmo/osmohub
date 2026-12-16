"use client";

import { useTransition } from "react";
import { PildoraVisibilidad } from "@/components/admin/PildoraVisibilidad";
import { alternarPublicacaoTema } from "@/lib/actions/content-structure";
import { alternarPublicacaoQuiz } from "@/lib/actions/content-quizzes";
import { alternarPublicacaoModelo3d } from "@/lib/actions/content-modelos3d";

// Botões do painel do tema que não são uma seção do próprio tema. Leem o valor direto das props:
// depois da action a página é revalidada e o estado novo chega sozinho.

export function PublicacaoTema({ topicoId, publicado }: { topicoId: string; publicado: boolean }) {
  const [pendiente, iniciar] = useTransition();
  return (
    <PildoraVisibilidad
      visible={publicado}
      pendiente={pendiente}
      rotulos={["Publicado", "Borrador"]}
      title={publicado ? "El alumno ve este tema — clic para pasarlo a borrador" : "El alumno no ve este tema — clic para publicarlo"}
      onClick={() => iniciar(() => alternarPublicacaoTema(topicoId, !publicado))}
      className="shrink-0"
    />
  );
}

type Quiz = { id: string; publicado: boolean; _count: { questoes: number } };

export function VisibilidadeQuizzes({ quizzes }: { quizzes: Quiz[] }) {
  const [pendiente, iniciar] = useTransition();
  const visible = quizzes.some((q) => q.publicado);
  // Questionário sem perguntas nunca é mostrado
  const alvos = quizzes.filter((q) => (visible ? q.publicado : q._count.questoes > 0));
  return (
    <PildoraVisibilidad
      visible={visible}
      pendiente={pendiente}
      deshabilitado={alvos.length === 0}
      title={alvos.length === 0 ? "Vincula un cuestionario con preguntas para mostrarlo" : `${visible ? "Ocultar" : "Mostrar"} — vale para todos los temas donde está vinculado`}
      onClick={() => iniciar(async () => { await Promise.all(alvos.map((q) => alternarPublicacaoQuiz(q.id, !visible))); })}
      className="ml-auto"
    />
  );
}

export function VisibilidadeModelos3d({ modelos }: { modelos: { id: string; publicado: boolean }[] }) {
  const [pendiente, iniciar] = useTransition();
  const visible = modelos.some((m) => m.publicado);
  return (
    <PildoraVisibilidad
      visible={visible}
      pendiente={pendiente}
      deshabilitado={modelos.length === 0}
      title={modelos.length === 0 ? "Vincula un modelo 3D para mostrarlo" : `${visible ? "Ocultar" : "Mostrar"} — vale para todos los temas donde está vinculado`}
      onClick={() => iniciar(async () => { await Promise.all(modelos.map((m) => alternarPublicacaoModelo3d(m.id, !visible))); })}
      className="ml-auto"
    />
  );
}
