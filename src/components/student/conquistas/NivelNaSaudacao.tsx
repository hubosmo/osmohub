import Link from "next/link";
import { getChavesDeConquista } from "@/lib/db/conquistas";
import { getMeuProgresso } from "@/lib/db/meu-progresso";
import { nivelGravado } from "@/lib/conquistas";
import { nivelDoAluno } from "@/lib/niveis-aluno";
import { NIVEIS } from "./niveis";
import { SeloDeConquista } from "./SeloDeConquista";

// Selo do nível ao lado do nome, nas boas-vindas. Usa o curso do último tema visto; sem ele, o mais adiantado.
export async function NivelNaSaudacao({ userId, cursoSlug }: { userId: string; cursoSlug?: string }) {
  const [cursos, chaves] = await Promise.all([
    getMeuProgresso(userId, cursoSlug).catch(() => []),
    getChavesDeConquista(userId).catch(() => []),
  ]);
  const curso = cursos.filter((c) => c.total > 0).sort((a, b) => b.completos / b.total - a.completos / a.total)[0];
  if (!curso) return null;

  const nivel = nivelDoAluno(curso.completos, curso.total, nivelGravado(chaves, curso.slug));
  const v = NIVEIS[nivel.visual];

  return (
    <Link
      href={`/mi-progreso?curso=${curso.slug}`}
      data-som="clique"
      aria-label={`Tu nivel en ${curso.nome}: ${nivel.nome}. Ver mi progreso`}
      className="btn-capa inline-flex items-center gap-2 rounded-full py-1 pl-2 pr-4 no-underline"
      style={{ border: `1px solid ${v.cor}`, backgroundColor: `color-mix(in srgb, ${v.cor} 16%, transparent)` }}
    >
      <SeloDeConquista icone="nivel" nivel={nivel.visual} tamanho={28} parado />
      <span className="text-left leading-tight">
        <span className="block text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>Nivel {nivel.indice + 1}</span>
        <span className="block text-sm font-extrabold" style={{ color: "var(--text-primary)" }}>{nivel.nome}</span>
      </span>
    </Link>
  );
}
