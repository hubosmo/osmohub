import { MARCA } from "@/lib/brand";
import { getCorDoCurso } from "@/lib/db/cursos";
import { CorDoCurso } from "@/components/student/CorDoCurso";

interface LayoutProps {
  children: React.ReactNode;
  params: Promise<{ curso: string }>;
}

// Marca com cor por curso (Oxígeno): tudo dentro do curso usa a cor dele. Na Osmo não faz nada.
export default async function CursoLayout({ children, params }: LayoutProps) {
  if (!MARCA.recursos.corPorCurso) return children;
  const { curso } = await params;
  const destaque = await getCorDoCurso(curso).catch(() => null);
  return (
    <>
      <CorDoCurso cor={destaque?.cor ?? null} nome={destaque?.nome} />
      {children}
    </>
  );
}
