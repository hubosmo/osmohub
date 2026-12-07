import { MARCA } from "@/lib/brand";
import { getCorDaArea } from "@/lib/db/cursos";
import { CorDoCurso } from "@/components/student/CorDoCurso";

interface LayoutProps {
  children: React.ReactNode;
  params: Promise<{ curso: string; disciplina: string; area: string }>;
}

// Cor da área (ex. Anatomía Normal), se ela tiver uma: vale na área e em todos os temas dela, por cima da cor
// da UP e do curso. Sem cor própria, continua a de cima. Na Osmo não faz nada.
export default async function AreaLayout({ children, params }: LayoutProps) {
  if (!MARCA.recursos.corPorCurso) return children;
  const { curso, disciplina, area } = await params;
  const destaque = await getCorDaArea(curso, disciplina, area).catch(() => null);
  return (
    <>
      <CorDoCurso cor={destaque?.cor ?? null} nome={destaque?.nome} />
      {children}
    </>
  );
}
