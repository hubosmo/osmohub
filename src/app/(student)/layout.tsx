import { Suspense } from "react";
import { exigirSessao } from "@/lib/auth/session";
import { isAdminUser } from "@/lib/auth/admin";
import { getNavData } from "@/lib/db/cursos";
import { getNovedadesDelAlumno } from "@/lib/db/novedades";
import { StudentLayout } from "@/components/layout/StudentLayout";
import { fotoDelUsuario, nombreDelUsuario } from "@/lib/perfil";
import { iniciarRelogio, medir } from "@/lib/perf-log";
import { estadoDeAcesso } from "@/lib/auth/acceso-contenido";
import { PruebaGratis } from "@/components/student/prueba/PruebaGratis";
import { AccesoNuevo } from "@/components/student/planes/AccesoNuevo";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const fimLayout = iniciarRelogio();
  // Usuário do token (conferido localmente) ou login; a confirmação na rede fica no proxy (ADR 0038).
  // Tem `cache`: a página reaproveita esta mesma leitura na requisição.
  const user = await exigirSessao();

  const userName = nombreDelUsuario(user);
  const userFoto = fotoDelUsuario(user);
  const userEmail = user?.email ?? undefined;

  // Independentes entre si: juntas, esperam só a mais lenta em vez de uma depois da outra
  const [isAdmin, navData, novedades, acesso] = await Promise.all([
    user ? medir("layout: isAdminUser", () => isAdminUser(user)) : false,
    medir("layout: getNavData", () => getNavData().catch(() => [])),
    // Se as tabelas de novedades ainda não existem no banco, o sino simplesmente fica vazio
    medir("layout: novedades", () => getNovedadesDelAlumno(user?.id ?? null, 8).catch(() => ({ items: [], nuevas: 0 }))),
    estadoDeAcesso(),
  ]);
  fimLayout("layout (total até montar)");

  return (
    <StudentLayout userName={userName} userFoto={userFoto} userEmail={userEmail} isAdmin={isAdmin} navData={navData} novedades={novedades}>
      {children}
      <Suspense>
        <AccesoNuevo />
      </Suspense>
      {acesso.modo === "prueba" && <PruebaGratis inicial={acesso.restante} />}
    </StudentLayout>
  );
}
