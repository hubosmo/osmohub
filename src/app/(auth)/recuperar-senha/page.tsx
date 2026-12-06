import { RecuperarSenhaForm } from "./RecuperarSenhaForm";

export const metadata = { title: "Recuperar contraseña" };

interface PageProps {
  searchParams: Promise<{ erro?: string }>;
}

// Pede o link para criar uma senha nova. `?erro=enlace` vem do /auth/callback quando o link do e-mail venceu.
export default async function RecuperarSenhaPage({ searchParams }: PageProps) {
  const { erro } = await searchParams;
  return <RecuperarSenhaForm linkVencido={erro === "enlace"} />;
}
