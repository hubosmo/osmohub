import { Check } from "lucide-react";
import { Dica } from "@/components/ui/Dica";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { BarraDeProgresso } from "@/components/student/BarraDeProgresso";
import type { ConquistaDaGaleria } from "@/lib/conquistas";
import { NIVEIS, emOrdemDeNivel } from "./niveis";
import { SeloDeConquista } from "./SeloDeConquista";

// «Mis logros», compacto: as ganhas coloridas, as que faltam apagadas e com o quanto falta. A descrição sai na dica.
export function GaleriaDeConquistas({ galeria }: { galeria: ConquistaDaGaleria[] }) {
  const ganhas = galeria.filter((c) => c.ganha).length;
  return (
    <section aria-labelledby="progreso-logros" className="entra mb-8">
      <h2 id="progreso-logros" className="mb-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
        Mis logros · {ganhas} de {galeria.length}
      </h2>
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6">
        {emOrdemDeNivel(galeria).map((c) => {
          const v = NIVEIS[c.nivel];
          return (
            <li key={c.chave} className="flex">
              <Dica texto={c.descricao} className="flex w-full">
                <span
                  className="relative flex w-full flex-col items-center rounded-xl px-1.5 py-2 text-center"
                  style={{ ...VIDRO_FOSCO, border: `1px solid ${c.ganha ? `color-mix(in srgb, ${v.cor} 55%, var(--border))` : "var(--border)"}` }}
                >
                  {c.ganha && (
                    <span aria-hidden="true" className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full" style={{ backgroundColor: v.cor, color: `color-mix(in srgb, ${v.escura} 50%, black)` }}>
                      <Check className="h-2.5 w-2.5" strokeWidth={4} />
                    </span>
                  )}
                  <span style={c.ganha ? undefined : { filter: "grayscale(1)", opacity: 0.4 }}>
                    <SeloDeConquista icone={c.icone} nivel={c.nivel} tamanho={34} parado />
                  </span>
                  <span className="mt-1 text-[11px] font-bold leading-tight" style={{ color: c.ganha ? "var(--text-primary)" : "var(--text-secondary)" }}>{c.titulo}</span>
                  <span className="sr-only">{c.descricao}</span>
                  <span className="mt-auto block w-full pt-1.5">
                    {c.ganha ? (
                      <span className="block text-[9px] font-bold uppercase tracking-wider" style={{ color: `color-mix(in srgb, ${v.cor} 65%, var(--text-primary))` }}>{v.rotulo}</span>
                    ) : (
                      <>
                        <BarraDeProgresso completos={c.atual} total={c.meta} cor="var(--accent)" rotulo={`Avance de ${c.titulo}`} />
                        <span className="block text-[10px] tabular-nums" style={{ color: "var(--text-muted)" }}>{c.atual} de {c.meta}</span>
                      </>
                    )}
                  </span>
                </span>
              </Dica>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
