import Link from "next/link";
import type { ReactNode } from "react";
import { ThemeAwareCapa } from "@/components/student/ThemeAwareCapa";
import { CapaPastaPadrao } from "./CapaPastaPadrao";
import { CapaPastaGerada } from "./CapaPastaGerada";
import { MARCA } from "@/lib/brand";
import { CapaReflexo } from "@/components/student/CapaReflexo";
import { cascata } from "@/lib/motion";

interface PastaCardProps {
  href: string;
  nome: string;
  descricao: string | null;
  subpastas: number;
  temas: number;
  // "alta": card vertical das pastas da raiz (como os cursos); "horizontal": subpastas (como as disciplinas)
  variante: "alta" | "horizontal";
  // Menu de opções (editar/eliminar), posicionado sobre o canto do card sem ficar dentro do link
  menu?: ReactNode;
  // Posição na lista: no celular o reflexo passa um card depois do outro
  ordem?: number;
}

function contagem(subpastas: number, temas: number) {
  const partes: string[] = [];
  if (subpastas > 0) partes.push(`${subpastas} ${subpastas === 1 ? "carpeta" : "carpetas"}`);
  partes.push(`${temas} ${temas === 1 ? "tema" : "temas"}`);
  return partes.join(" · ");
}

function ComMenu({ menu, children }: { menu?: ReactNode; children: ReactNode }) {
  if (!menu) return <>{children}</>;
  return (
    <div className="relative">
      {children}
      <div className="absolute right-2 top-2 z-20">{menu}</div>
    </div>
  );
}

export function PastaCard({ href, nome, descricao, subpastas, temas, variante, menu, ordem = 0 }: PastaCardProps) {
  if (variante === "alta") {
    return (
      <ComMenu menu={menu}>
      <Link
        href={href}
        data-som="cartao"
        className="entra group relative block aspect-[3/4] overflow-hidden rounded-2xl transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
        style={{ border: "1px solid var(--border)", backgroundColor: "var(--bg-surface)", ...cascata(ordem) }}
      >
        {MARCA.recursos.capaMiPlan ? (
          <ThemeAwareCapa
            capaUrlDark={MARCA.recursos.capaMiPlan.escuro}
            capaUrlLight={MARCA.recursos.capaMiPlan.claro}
            alt=""
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <CapaPastaGerada className="absolute inset-0 transition-transform duration-500 group-hover:scale-[1.03]" />
        )}
        {/* Reflexo: hover no computador, automático no celular (igual ao das capas de curso) */}
        <CapaReflexo ordem={ordem} />
        {/* Escurecimento do rodapé: mesma cor das capas de curso, por tema */}
        <div
          className="absolute inset-x-0 bottom-0 px-4 pb-4 pt-16"
          style={{ background: "linear-gradient(to top, var(--capa-overlay) 0%, transparent 100%)" }}
        >
          <p className="text-base font-semibold leading-snug line-clamp-2 text-white">{nome}</p>
          {descricao && (
            <p className="mt-1 text-xs leading-relaxed line-clamp-2 text-white/80">{descricao}</p>
          )}
          <p className="mt-2 text-xs text-white/70">{contagem(subpastas, temas)}</p>
        </div>
      </Link>
      </ComMenu>
    );
  }

  return (
    <ComMenu menu={menu}>
    <Link
      href={href}
      data-som="cartao"
      className="entra group flex rounded-xl overflow-hidden transition-all duration-150 hover:shadow-md hover:-translate-y-0.5"
      style={{ border: "1px solid var(--border)", backgroundColor: "var(--bg-surface)", ...cascata(ordem) }}
    >
      <CapaPastaPadrao className="shrink-0" iconSize={28} />
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 px-4 py-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold leading-snug truncate" style={{ color: "var(--accent)" }}>{nome}</p>
          {descricao && (
            <p className="mt-1 text-xs leading-relaxed line-clamp-2" style={{ color: "var(--text-secondary)" }}>{descricao}</p>
          )}
        </div>
        <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>{contagem(subpastas, temas)}</p>
      </div>
    </Link>
    </ComMenu>
  );
}
