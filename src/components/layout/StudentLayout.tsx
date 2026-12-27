import { StudentHeader } from "./StudentHeader";
import { PageTransition } from "./PageTransition";
import { DashboardFundo } from "./DashboardFundo";
import { Celebrador } from "@/components/student/conquistas/Celebrador";
import { UserProvider } from "@/components/providers/UserProvider";
import type { NavCurso } from "@/types/nav";
import type { NovedadesResumen } from "@/lib/novedades";

interface StudentLayoutProps {
  children: React.ReactNode;
  userName?: string;
  userFoto?: string | null;
  userEmail?: string;
  isAdmin?: boolean;
  navData?: NavCurso[];
  novedades?: NovedadesResumen;
}

export function StudentLayout({ children, userName, userFoto, userEmail, isAdmin, navData, novedades }: StudentLayoutProps) {
  return (
    <UserProvider userName={userName ?? "Estudiante"} userEmail={userEmail} isAdmin={isAdmin}>
      <div className="min-h-screen flex flex-col relative isolate" style={{ backgroundColor: "var(--bg-base)" }}>
        <DashboardFundo />
        <StudentHeader userName={userName} userFoto={userFoto} userEmail={userEmail} isAdmin={isAdmin} navData={navData} novedades={novedades} />
        <main className="flex-1 w-full px-4 lg:px-8 py-6" style={{ overflowX: "clip" }}>
          <PageTransition>{children}</PageTransition>
        <Celebrador />
        </main>
      </div>
    </UserProvider>
  );
}
