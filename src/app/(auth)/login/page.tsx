import { Suspense } from "react";
import { LoginForm } from "./LoginForm";

// Página estática: não lê a URL no servidor. O aviso de sessão encerrada é lido em LoginForm, no navegador.
export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
