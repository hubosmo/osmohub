import { MARCA } from "@/lib/brand";
import { getCorDoCurso, getFundoDoCurso } from "@/lib/db/cursos";
import { CorDoCurso } from "@/components/student/CorDoCurso";
import { FundoDeTela } from "@/components/student/FundoDeTela";

interface LayoutProps {
  children: React.ReactNode;
  params: Promise<{ curso: string }>;
}

// Tudo dentro do curso usa o fundo dele (se o admin enviou) e, nas marcas com cor por curso (Oxígeno), a cor dele.
export default async function CursoLayout({ children, params }: LayoutProps) {
  const { curso } = await params;
  const [destaque, fundo] = await Promise.all([
    MARCA.recursos.corPorCurso ? getCorDoCurso(curso).catch(() => null) : null,
    getFundoDoCurso(curso).catch(() => null),
  ]);
  return (
    <>
      <CorDoCurso cor={destaque?.cor ?? null} nome={destaque?.nome} />
      <FundoDeTela fundo={fundo} classe="fundo-curso" />
      {children}
    </>
  );
}
