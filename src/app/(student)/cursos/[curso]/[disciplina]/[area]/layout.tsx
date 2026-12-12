import { MARCA } from "@/lib/brand";
import { getCorDaArea, getFundoDaArea } from "@/lib/db/cursos";
import { CorDoCurso } from "@/components/student/CorDoCurso";
import { FundoDeTela } from "@/components/student/FundoDeTela";

interface LayoutProps {
  children: React.ReactNode;
  params: Promise<{ curso: string; disciplina: string; area: string }>;
}

// Fundo e cor próprios da área (ex. Anatomía Normal), se ela tiver: valem na área e em todos os temas dela, por
// cima dos do curso. Sem eles, continuam os de cima. A cor só existe nas marcas com cor por curso (Oxígeno).
export default async function AreaLayout({ children, params }: LayoutProps) {
  const { curso, disciplina, area } = await params;
  const [destaque, fundo] = await Promise.all([
    MARCA.recursos.corPorCurso ? getCorDaArea(curso, disciplina, area).catch(() => null) : null,
    getFundoDaArea(curso, disciplina, area).catch(() => null),
  ]);
  return (
    <>
      <CorDoCurso cor={destaque?.cor ?? null} nome={destaque?.nome} />
      <FundoDeTela fundo={fundo} classe="fundo-area" />
      {children}
    </>
  );
}
