import { notFound } from "next/navigation";
import { getDisciplinaPorSlug } from "@/lib/db/cursos";
import { DisciplinaAreas } from "@/components/student/DisciplinaAreas";
import { SituacionProblema } from "@/components/student/SituacionProblema";
import { MARCA } from "@/lib/brand";
import { textoSemHtml } from "@/lib/utils";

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

  return (
    <div className="-mx-4 lg:-mx-8 -mt-6">
      <DisciplinaAreas
        cursoSlug={cursoSlug}
        disciplinaSlug={disciplinaSlug}
        cursoNome={disciplina.curso.nome}
        disciplinaNome={disciplina.nome}
        accentColor={disciplina.cor_destaque ?? "var(--accent)"}
        areas={disciplina.areas}
        destaque={situacao ? <SituacionProblema texto={situacao} /> : undefined}
      />
    </div>
  );
}
