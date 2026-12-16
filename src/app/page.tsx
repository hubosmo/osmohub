import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { BarraPublica } from "@/components/marketing/BarraPublica";
import { Abertura } from "@/components/marketing/Abertura";
import { SecaoPrecos } from "@/components/marketing/SecaoPrecos";
import { SecaoPerguntas } from "@/components/marketing/SecaoPerguntas";
import { SecaoChamadaFinal } from "@/components/marketing/SecaoChamadaFinal";
import { SecaoMetodo } from "@/components/marketing/SecaoMetodo";
import { SecaoConteudo } from "@/components/marketing/SecaoConteudo";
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
      <main className="flex-1">
        {/* A chamada ocupa a primeira tela inteira (menos a barra) */}
        <div className="flex min-h-[calc(100dvh-4rem)] items-center">
          <Abertura />
        </div>
        <SecaoConteudo />
        <SecaoMetodo />
        <SecaoPrecos />
        <SecaoPerguntas />
        <SecaoChamadaFinal />
      </main>
      {MARCA.portada.aviso && (
        <footer className="border-t border-[var(--border)] px-4 py-5 text-center text-xs" style={{ ...VIDRO_FOSCO, color: "var(--text-secondary)" }}>
          {MARCA.portada.aviso}
        </footer>
      )}
    </div>
  );
}
