import { ThemeAwareCapa } from "@/components/student/ThemeAwareCapa";
import { TituloCapa } from "@/components/student/TituloCapa";
import { MARCA } from "@/lib/brand";
import type { MateriaDoPlano } from "./MontePlano";

// A arte 9:16 de uma matéria, na fileira e no carrinho. Sem capa enviada, o nome no estilo das capas sobre um degradê
export function ArteDaMateria({ materia }: { materia: MateriaDoPlano }) {
  if (materia.capa_url || materia.capa_url_light) {
    return <ThemeAwareCapa capaUrlDark={materia.capa_url} capaUrlLight={materia.capa_url_light} alt="" className="h-full w-full object-cover" />;
  }
  return (
    <span className="flex h-full w-full items-center justify-center overflow-hidden px-1 [container-type:inline-size]" style={{ background: "linear-gradient(160deg, color-mix(in srgb, var(--accent) 20%, var(--bg-surface)), color-mix(in srgb, var(--accent) 55%, var(--bg-surface)))" }}>
      {MARCA.recursos.tituloCapa ? (
        <TituloCapa como="span" nome={materia.nome.toLowerCase()} className="titulo-capa-mini" />
      ) : (
        <span className="text-center text-xs font-bold" style={{ color: "var(--text-primary)" }}>{materia.nome}</span>
      )}
    </span>
  );
}
