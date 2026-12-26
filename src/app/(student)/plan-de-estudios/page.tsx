import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { FolderOpen } from "lucide-react";
import { getSessionUser } from "@/lib/auth/session";
import { listarPastasDoUsuario } from "@/lib/db/pastas";
import { nivelMaisFundoDaArvore } from "@/lib/pastas";
import { AbasDoPlano } from "@/components/student/pastas/AbasDoPlano";
import { PlanoShell } from "@/components/student/pastas/PlanoShell";
import { PastaCard } from "@/components/student/pastas/PastaCard";
import { NuevaPastaCard } from "@/components/student/pastas/NuevaPastaCard";
import { PastaAcoes } from "@/components/student/pastas/PastaAcoes";
import { EstadoVazio } from "@/components/student/EstadoVazio";
import { TituloDePagina } from "@/components/student/TituloDePagina";

export const metadata: Metadata = { title: "Mi plan" };

export default async function PlanDeEstudiosPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const todas = await listarPastasDoUsuario(user.id);
  const raiz = todas.filter((p) => p.pai_id === null);

  return (
    <PlanoShell migalhas={[]}>
      <TituloDePagina cima="organiza tu" baixo="plan de estudio" simples="Mi plan" />
      <AbasDoPlano ativa="carpetas" />
      <p className="text-sm mb-6" style={{ color: "var(--text-secondary)" }}>
        Organiza tu estudio en carpetas y guarda en ellas los temas que quieres repasar.
      </p>

      {raiz.length === 0 && (
        <EstadoVazio compacto selo={["tu", "plan"]} icone={FolderOpen} texto="Aún no tienes carpetas. Crea la primera." />
      )}

      {/* Celular: 2 por fileira (cards altos como os cursos); a partir de sm, quantos couberem em 240 px */}
      <div className="grid grid-cols-2 gap-3 sm:gap-5 sm:[grid-template-columns:repeat(auto-fill,minmax(240px,1fr))]">
        {raiz.map((p, i) => (
          <PastaCard
            key={p.id} ordem={i} variante="alta" href={`/plan-de-estudios/${p.id}`}
            nome={p.nome} descricao={p.descricao} subpastas={p._count.filhas} temas={p._count.itens}
            menu={<PastaAcoes variante="menu" pastaId={p.id} nome={p.nome} descricao={p.descricao} niveis={{ atual: p.niveis_max, minimo: nivelMaisFundoDaArvore(todas, p.id) }} />}
          />
        ))}
        <NuevaPastaCard paiId={null} variante="alta" />
      </div>
    </PlanoShell>
  );
}
