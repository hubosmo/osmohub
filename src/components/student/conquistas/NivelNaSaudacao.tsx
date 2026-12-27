import { getChavesDeConquista } from "@/lib/db/conquistas";
import { getMeuProgresso } from "@/lib/db/meu-progresso";
import { nivelGravado } from "@/lib/conquistas";
import { nivelDoAluno } from "@/lib/niveis-aluno";
import { SeloDoNivel } from "./SeloDoNivel";

// Selo do nível ao lado do nome, nas boas-vindas. Usa o curso do último tema visto; sem ele, o mais adiantado.
export async function NivelNaSaudacao({ userId, cursoSlug }: { userId: string; cursoSlug?: string }) {
  const [cursos, chaves] = await Promise.all([
    getMeuProgresso(userId, cursoSlug).catch(() => []),
    getChavesDeConquista(userId).catch(() => []),
  ]);
  const curso = cursos.filter((c) => c.total > 0).sort((a, b) => b.completos / b.total - a.completos / a.total)[0];
  // Aluno novo: o emblema só aparece depois do popup de entrada (ADR 0048)
  if (!curso || chaves.length === 0) return null;

  const nivel = nivelDoAluno(curso.completos, curso.total, nivelGravado(chaves, curso.slug));
  return <SeloDoNivel nivel={nivel} curso={curso.nome} href={`/mi-progreso?curso=${curso.slug}`} />;
}
