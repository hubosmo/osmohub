import { MARCA } from "@/lib/brand";
import { getCorDaDisciplina } from "@/lib/db/cursos";
import { CorDoCurso } from "@/components/student/CorDoCurso";

interface LayoutProps {
  children: React.ReactNode;
  params: Promise<{ curso: string; disciplina: string }>;
}

// Cor da disciplina (UP na Oxígeno), se ela tiver uma: vale aqui dentro e passa por cima da do curso
// (o <style> deste layout vem depois do do curso). Sem cor própria, continua a do curso. Na Osmo não faz nada.
export default async function DisciplinaLayout({ children, params }: LayoutProps) {
  if (!MARCA.recursos.corPorCurso) return children;
  const { curso, disciplina } = await params;
  const cor = await getCorDaDisciplina(curso, disciplina).catch(() => null);
  return (
    <>
      <CorDoCurso cor={cor} />
      {children}
    </>
  );
}
