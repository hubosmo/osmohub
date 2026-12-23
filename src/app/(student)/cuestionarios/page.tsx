import type { Metadata } from "next";
import { getSessionUser } from "@/lib/auth/session";
import { listarCuestionarios } from "@/lib/db/cuestionarios";
import { getResumoTentativas, type ResumoTentativas } from "@/lib/db/tentativas";
import { CuestionariosSeguir } from "@/components/student/CuestionariosSeguir";
import { CuestionariosLista } from "@/components/student/CuestionariosLista";
import { TituloDePagina } from "@/components/student/TituloDePagina";
import { cascata } from "@/lib/motion";

export const metadata: Metadata = { title: "Cuestionarios" };

export default async function CuestionariosPage() {
  const user = await getSessionUser();
  const cuestionarios = await listarCuestionarios();
  const resumos: Record<string, ResumoTentativas> = user
    ? await getResumoTentativas(user.id, cuestionarios.map((c) => c.id)).catch(() => ({}))
    : {};

  return (
    <div className="mx-auto max-w-5xl py-4">
      <TituloDePagina cima="practica con los" baixo="cuestionarios" simples="Cuestionarios" className="mb-2" />
      <p className="entra mb-6 text-sm" style={{ color: "var(--text-muted)", ...cascata(1) }}>Pon a prueba lo que estudiaste, sin buscar tema por tema.</p>
      {user && <CuestionariosSeguir cuestionarios={cuestionarios} resumos={resumos} />}
      <CuestionariosLista cuestionarios={cuestionarios} resumos={resumos} />
    </div>
  );
}
