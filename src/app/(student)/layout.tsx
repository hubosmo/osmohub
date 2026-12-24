import { exigirSessao } from "@/lib/auth/session";
import { isAdminUser } from "@/lib/auth/admin";
import { getNavData } from "@/lib/db/cursos";
import { getNovedadesDelAlumno } from "@/lib/db/novedades";
import { StudentLayout } from "@/components/layout/StudentLayout";
import { iniciarRelogio, medir } from "@/lib/perf-log";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const fimLayout = iniciarRelogio();
  // Confirma a sessão no Supabase (o proxy só confere o token) e manda ao login se ela não existir mais.
  // Tem `cache`: a página reaproveita esta mesma chamada na requisição.
  const user = await exigirSessao();

  const userName =
    (user?.user_metadata?.full_name as string | undefined) ??
    user?.email?.split("@")[0] ??
    "Estudiante";
  const userEmail = user?.email ?? undefined;

  // Independentes entre si: juntas, esperam só a mais lenta em vez de uma depois da outra
  const [isAdmin, navData, novedades] = await Promise.all([
    user ? medir("layout: isAdminUser", () => isAdminUser(user)) : false,
    medir("layout: getNavData", () => getNavData().catch(() => [])),
    // Se as tabelas de novedades ainda não existem no banco, o sino simplesmente fica vazio
    medir("layout: novedades", () => getNovedadesDelAlumno(user?.id ?? null, 8).catch(() => ({ items: [], nuevas: 0 }))),
  ]);
  fimLayout("layout (total até montar)");

  return (
    <StudentLayout userName={userName} userEmail={userEmail} isAdmin={isAdmin} navData={navData} novedades={novedades}>
      {children}
    </StudentLayout>
  );
}
