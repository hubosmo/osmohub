import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { BarraPublica } from "@/components/marketing/BarraPublica";
import { Abertura } from "@/components/marketing/Abertura";
import { FundoPublico } from "@/components/marketing/FundoPublico";
import { MARCA } from "@/lib/brand";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";

// Página inicial pública (docs/site-publico.md). Aluno com sessão vai direto para a plataforma.
export default async function HomePage() {
  if (await getSessionUser()) redirect("/dashboard");

  return (
    <div className="flex min-h-screen flex-col">
      <FundoPublico />
      <BarraPublica />
      <main className="flex flex-1 items-center">
        <Abertura />
      </main>
      {MARCA.portada.aviso && (
        <footer className="border-t border-[var(--border)] px-4 py-5 text-center text-xs" style={{ ...VIDRO_FOSCO, color: "var(--text-secondary)" }}>
          {MARCA.portada.aviso}
        </footer>
      )}
    </div>
  );
}
