import type { Metadata } from "next";
import { exigirSessao } from "@/lib/auth/session";
import { getTemasDasUps, listarCursosComUps, listarEventos } from "@/lib/db/calendario";
import { calcularPlano, type Plano } from "@/lib/plano-estudo";
import { hojeEnArgentina } from "@/lib/calendario";
import { Calendario } from "@/components/student/calendario/Calendario";
import { AbasDoPlano } from "@/components/student/pastas/AbasDoPlano";
import { PlanoShell } from "@/components/student/pastas/PlanoShell";
import { TituloDePagina } from "@/components/student/TituloDePagina";

export const metadata: Metadata = { title: "Calendario" };

async function carregar(userId: string, hoje: string) {
  const [eventos, cursos] = await Promise.all([listarEventos(userId), listarCursosComUps()]);
  const comPlano = eventos.filter((e) => e.upIds.length && e.fecha >= hoje);
  const temas = await getTemasDasUps(userId, [...new Set(comPlano.flatMap((e) => e.upIds))], hoje);
  const planos: Record<string, Plano> = {};
  for (const e of comPlano) planos[e.id] = calcularPlano(e, temas.filter((t) => e.upIds.includes(t.upId)), hoje);
  return { eventos, cursos, planos };
}

export default async function CalendarioPage() {
  const user = await exigirSessao();
  const hoje = hojeEnArgentina();
  // null: o banco não respondeu
  const dados = await carregar(user.id, hoje).catch((e) => {
    console.error("[calendario]", e instanceof Error ? e.message : e);
    return null;
  });

  return (
    <PlanoShell migalhas={[]}>
      <TituloDePagina cima="organiza tu" baixo="calendario" simples="Calendario" />
      <AbasDoPlano ativa="calendario" />
      {dados ? (
        <Calendario hoje={hoje} {...dados} />
      ) : (
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>No pudimos cargar tu calendario. Intenta de nuevo más tarde.</p>
      )}
    </PlanoShell>
  );
}
