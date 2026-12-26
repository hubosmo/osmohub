import { exigirSessao } from "@/lib/auth/session";
import { UserProvider } from "@/components/providers/UserProvider";

export default async function QuizLayout({ children }: { children: React.ReactNode }) {
  // Usuário do token (conferido localmente) ou login; a confirmação na rede fica no proxy (ADR 0038)
  const user = await exigirSessao();

  const userName =
    (user?.user_metadata?.nombre as string | undefined) ??
    (user?.user_metadata?.full_name as string | undefined) ??
    user?.email?.split("@")[0] ??
    "Estudiante";

  return (
    <UserProvider userName={userName}>
      {children}
    </UserProvider>
  );
}
