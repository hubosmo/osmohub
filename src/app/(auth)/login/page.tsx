import { LoginForm } from "./LoginForm";

interface PageProps {
  searchParams: Promise<{ motivo?: string; error?: string }>;
}

// `?motivo=sesion-cerrada` vem do middleware quando a sessão foi encerrada por outro login (ADR 0036);
// `?error=auth_callback_failed` vem do /auth/callback quando o link do e-mail não abriu a sessão
export default async function LoginPage({ searchParams }: PageProps) {
  const { motivo, error } = await searchParams;
  return <LoginForm sesionCerrada={motivo === "sesion-cerrada"} enlaceFallido={error === "auth_callback_failed"} />;
}
