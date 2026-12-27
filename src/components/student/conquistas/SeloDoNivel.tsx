import Link from "next/link";
import type { NivelDoAlunoNoCurso } from "@/lib/niveis-aluno";
import { NIVEIS } from "./niveis";
import { SeloDeConquista } from "./SeloDeConquista";

// Pílula do nível ao lado do nome. No celular fica só a medalha e o nome do nível, para caber na mesma linha.
export function SeloDoNivel({ nivel, curso, href }: { nivel: NivelDoAlunoNoCurso; curso: string; href: string }) {
  const v = NIVEIS[nivel.visual];
  return (
    <Link
      href={href}
      data-som="clique"
      aria-label={`Tu nivel en ${curso}: ${nivel.nome}. Ver mi progreso`}
      className="btn-capa emblema-entra inline-flex shrink-0 items-center gap-0.5 rounded-full pl-1 pr-2 no-underline sm:gap-2.5 sm:py-1 sm:pl-2.5 sm:pr-4"
      style={{ border: `1px solid ${v.cor}`, backgroundColor: `color-mix(in srgb, ${v.cor} 16%, transparent)` }}
    >
      <span className="emblema-gira flex scale-[0.8] sm:scale-125">
        <SeloDeConquista icone="nivel" nivel={nivel.visual} tamanho={20} parado />
      </span>
      <span className="text-left leading-tight">
        <span className="hidden text-[10px] font-bold uppercase tracking-widest sm:block" style={{ color: "var(--text-muted)" }}>Nivel {nivel.indice + 1}</span>
        <span className="block text-[10px] font-extrabold sm:text-sm" style={{ color: "var(--text-primary)" }}>{nivel.nome}</span>
      </span>
    </Link>
  );
}
