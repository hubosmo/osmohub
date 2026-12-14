import { ThemeAwareCapa } from "@/components/student/ThemeAwareCapa";
import { fonteCapa } from "@/components/student/fonte-capa";
import type { UnidadeDaPortada } from "./montar-materias";

// A arte 9:16 de uma unidade, usada no cartão e no popup. Sem capa vertical, um degradê na cor da matéria com o nome.
// A que ainda não foi publicada fica apagada. `className` vai na imagem
export function CapaDaUnidade({ unidade, cor, className = "" }: { unidade: UnidadeDaPortada; cor: string; className?: string }) {
  const { nome, publicado, capa_vertical_url, capa_vertical_url_light } = unidade;

  if (capa_vertical_url || capa_vertical_url_light) {
    return <ThemeAwareCapa capaUrlDark={capa_vertical_url} capaUrlLight={capa_vertical_url_light} alt="" className={`h-full w-full object-cover ${publicado ? "" : "opacity-40 grayscale"} ${className}`} />;
  }
  return (
    <span className="flex h-full w-full items-center justify-center px-2" style={{ background: `linear-gradient(160deg, color-mix(in srgb, ${cor} ${publicado ? 25 : 8}%, transparent), color-mix(in srgb, ${cor} ${publicado ? 60 : 22}%, transparent))` }}>
      <span className={`${fonteCapa.className} text-3xl`} style={{ color: publicado ? "var(--text-primary)" : "var(--text-muted)" }}>{nome}</span>
    </span>
  );
}
