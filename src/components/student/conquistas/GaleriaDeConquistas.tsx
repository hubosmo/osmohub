import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { BarraDeProgresso } from "@/components/student/BarraDeProgresso";
import type { ConquistaDaGaleria } from "@/lib/conquistas";
import { NIVEIS, emOrdemDeNivel } from "./niveis";
import { SeloDeConquista } from "./SeloDeConquista";

// «Mis logros»: as ganhas coloridas, as que faltam apagadas e com o quanto falta
export function GaleriaDeConquistas({ galeria }: { galeria: ConquistaDaGaleria[] }) {
  const ganhas = galeria.filter((c) => c.ganha).length;
  return (
    <section aria-labelledby="progreso-logros" className="entra mb-8">
      <h2 id="progreso-logros" className="mb-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>
        Mis logros · {ganhas} de {galeria.length}
      </h2>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        {emOrdemDeNivel(galeria).map((c) => {
          const v = NIVEIS[c.nivel];
          return (
            <li
              key={c.chave}
              className="flex flex-col items-center rounded-2xl p-3 text-center"
              style={{ ...VIDRO_FOSCO, border: `1px solid ${c.ganha ? `color-mix(in srgb, ${v.cor} 55%, var(--border))` : "var(--border)"}` }}
            >
              <span style={c.ganha ? undefined : { filter: "grayscale(1)", opacity: 0.4 }}>
                <SeloDeConquista icone={c.icone} nivel={c.nivel} tamanho={52} parado />
              </span>
              <p className="mt-2 text-sm font-bold leading-tight" style={{ color: c.ganha ? "var(--text-primary)" : "var(--text-secondary)" }}>{c.titulo}</p>
              <p className="mt-1 text-[11px]" style={{ color: "var(--text-muted)" }}>{c.descricao}</p>
              <div className="mt-auto w-full pt-2">
                {c.ganha ? (
                  <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: `color-mix(in srgb, ${v.cor} 65%, var(--text-primary))` }}>Conseguido · {v.rotulo}</p>
                ) : (
                  <>
                    <BarraDeProgresso completos={c.atual} total={c.meta} cor="var(--accent)" rotulo={`Avance de ${c.titulo}`} />
                    <p className="mt-1 text-[11px] tabular-nums" style={{ color: "var(--text-muted)" }}>{c.atual} de {c.meta}</p>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
