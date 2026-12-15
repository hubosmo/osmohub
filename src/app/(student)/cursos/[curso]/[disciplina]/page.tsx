import { notFound } from "next/navigation";
import { getDisciplinaPorSlug } from "@/lib/db/disciplinas";
import { DisciplinaAreas } from "@/components/student/DisciplinaAreas";
import { SituacionProblema } from "@/components/student/SituacionProblema";
import { MARCA } from "@/lib/brand";
import { textoSemHtml } from "@/lib/utils";
import { getSessionUser } from "@/lib/auth/session";
import { getStatusDosTopicos } from "@/lib/db/progresso";
import type { StatusTopico } from "@/lib/progresso";

interface PageProps {
  params: Promise<{ curso: string; disciplina: string }>;
}

export default async function DisciplinaPage({ params }: PageProps) {
  const { curso: cursoSlug, disciplina: disciplinaSlug } = await params;
  const disciplina = await getDisciplinaPorSlug(cursoSlug, disciplinaSlug).catch(() => null);
  if (!disciplina) notFound();

  // Oxígeno: a descrição da UP é a situación problema (cartão no topo). Vazia (ou só formatação), não aparece.
  const situacao = MARCA.recursos.situacaoProblema && disciplina.descricao && textoSemHtml(disciplina.descricao)
    ? disciplina.descricao
    : null;

  const user = await getSessionUser();
  const temaIds = disciplina.areas.flatMap((a) => a.topicos.map((t) => t.id));
  const statusTopicos: Record<string, StatusTopico | null> = user
    ? await getStatusDosTopicos(user.id, temaIds).catch(() => ({}))
    : {};

  return (
    <div className="-mx-4 lg:-mx-8 -mt-6">
      <DisciplinaAreas
        cursoSlug={cursoSlug}
        disciplinaSlug={disciplinaSlug}
        cursoNome={disciplina.curso.nome}
        disciplinaNome={disciplina.nome}
        accentColor={disciplina.cor_destaque ?? "var(--accent)"}
        areas={disciplina.areas}
        statusTopicos={statusTopicos}
        destaque={situacao ? <SituacionProblema texto={situacao} /> : undefined}
      />
    </div>
  );
}
