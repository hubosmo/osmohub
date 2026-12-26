import type { Metadata } from "next";
import { exigirSessao } from "@/lib/auth/session";
import { carregarCalendario } from "@/lib/db/calendario";
import { hojeEnArgentina } from "@/lib/calendario";
import { MisPlanes } from "@/components/student/calendario/MisPlanes";
import { AbasDoPlano } from "@/components/student/pastas/AbasDoPlano";
import { PlanoShell } from "@/components/student/pastas/PlanoShell";
import { TituloDePagina } from "@/components/student/TituloDePagina";

export const metadata: Metadata = { title: "Mis planes" };

export default async function MisPlanesPage() {
  const user = await exigirSessao();
  const hoje = hojeEnArgentina();
  // null: o banco não respondeu
  const dados = await carregarCalendario(user.id, hoje).catch((e) => {
    console.error("[mis-planes]", e instanceof Error ? e.message : e);
    return null;
  });

  return (
    <PlanoShell migalhas={[]}>
      <TituloDePagina cima="tus" baixo="planes" simples="Mis planes" />
      <AbasDoPlano ativa="planes" />
      {dados ? (
        <MisPlanes hoje={hoje} {...dados} />
      ) : (
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>No pudimos cargar tus planes. Intenta de nuevo más tarde.</p>
      )}
    </PlanoShell>
  );
}
