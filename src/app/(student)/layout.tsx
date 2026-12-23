import { getSessionUser } from "@/lib/auth/session";
import { isAdminUser } from "@/lib/auth/admin";
import { getNavData } from "@/lib/db/cursos";
import { getNovedadesDelAlumno } from "@/lib/db/novedades";
import { StudentLayout } from "@/components/layout/StudentLayout";

export default async function Layout({ children }: { children: React.ReactNode }) {
  // `getSessionUser` tem `cache`: a página reaproveita esta mesma chamada ao Supabase Auth na requisição
  const user = await getSessionUser();

  const userName =
    (user?.user_metadata?.full_name as string | undefined) ??
    user?.email?.split("@")[0] ??
    "Estudiante";
  const userEmail = user?.email ?? undefined;

  // Independentes entre si: juntas, esperam só a mais lenta em vez de uma depois da outra
  const [isAdmin, navData, novedades] = await Promise.all([
    user ? isAdminUser(user) : false,
    getNavData().catch(() => []),
    // Se as tabelas de novedades ainda não existem no banco, o sino simplesmente fica vazio
    getNovedadesDelAlumno(user?.id ?? null, 8).catch(() => ({ items: [], nuevas: 0 })),
  ]);

  return (
    <StudentLayout userName={userName} userEmail={userEmail} isAdmin={isAdmin} navData={navData} novedades={novedades}>
      {children}
    </StudentLayout>
  );
}
