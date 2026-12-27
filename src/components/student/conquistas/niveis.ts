import type { Conquista, NivelConquista } from "@/lib/conquistas";

export type VisualDoNivel = { rotulo: string; frase: string; cor: string; clara: string; escura: string };

const BRONZE = "color-mix(in srgb, color-mix(in srgb, var(--warning) 55%, var(--error)) 80%, black)";
const PRATA = "color-mix(in srgb, var(--text-muted) 45%, white)";
const OURO = "color-mix(in srgb, var(--warning) 68%, yellow)";

const tons = (base: string) => ({
  cor: base,
  clara: `color-mix(in srgb, ${base} 45%, white)`,
  escura: `color-mix(in srgb, ${base} 55%, black)`,
});

export const NIVEIS: Record<NivelConquista, VisualDoNivel> = {
  paso: { rotulo: "Primer paso", frase: "¡Buen comienzo! Cada paso cuenta.", ...tons(BRONZE) },
  dominio: { rotulo: "Dominio", frase: "Estás dominando el contenido. ¡Sigue así!", ...tons(PRATA) },
  hito: { rotulo: "Hito", frase: "¡Un hito enorme! Te lo ganaste.", ...tons(OURO) },
};

const ORDEM: NivelConquista[] = ["paso", "dominio", "hito"];

export function emOrdemDeNivel<T extends Conquista>(conquistas: T[]): T[] {
  return [...conquistas].sort((a, b) => ORDEM.indexOf(a.nivel) - ORDEM.indexOf(b.nivel));
}

// O popup veste o nível mais alto entre as conquistas que mostra
export function maiorNivel(conquistas: Conquista[]): NivelConquista {
  return conquistas.reduce<NivelConquista>((maior, c) => (ORDEM.indexOf(c.nivel) > ORDEM.indexOf(maior) ? c.nivel : maior), "paso");
}
