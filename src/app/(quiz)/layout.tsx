import { exigirSessao } from "@/lib/auth/session";
import { UserProvider } from "@/components/providers/UserProvider";

export default async function QuizLayout({ children }: { children: React.ReactNode }) {
  // Confirma a sessão no Supabase (o proxy só confere o token) e manda ao login se ela não existir mais
  const user = await exigirSessao();

  const userName =
    (user?.user_metadata?.full_name as string | undefined) ??
    user?.email?.split("@")[0] ??
    "Estudiante";

  return (
    <UserProvider userName={userName}>
      {children}
    </UserProvider>
  );
}
