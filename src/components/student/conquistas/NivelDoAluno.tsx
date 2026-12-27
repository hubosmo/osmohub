import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { MARCA } from "@/lib/brand";
import { LIMIARES, VISUAL_DO_NIVEL, type NivelDoAlunoNoCurso } from "@/lib/niveis-aluno";
import { NIVEIS } from "./niveis";
import { TrofeuAnimado } from "./TrofeuAnimado";

// Cartão «Tu nivel» de «Mi progreso»: o troféu do nível, o quanto falta para o próximo e o caminho todo
export function NivelDoAluno({ nivel, curso }: { nivel: NivelDoAlunoNoCurso; curso: string }) {
  const v = NIVEIS[nivel.visual];
  return (
    <section aria-labelledby="progreso-nivel" className="entra mb-8">
      <h2 id="progreso-nivel" className="mb-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>Tu nivel en {curso}</h2>
      <div
        className="sombra-cartao rounded-2xl p-4 sm:p-5"
        style={{ ...VIDRO_FOSCO, border: `1px solid color-mix(in srgb, ${v.cor} 55%, var(--border))` }}
      >
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-6">
          <div className="shrink-0 pt-3">
            <TrofeuAnimado nivel={nivel.visual} />
          </div>
          <div className="w-full min-w-0 text-center sm:text-left">
            <p className="text-[11px] font-bold uppercase tracking-widest" style={{ color: `color-mix(in srgb, ${v.cor} 65%, var(--text-primary))` }}>
              Nivel {nivel.indice + 1} de {LIMIARES.length}
            </p>
            <p className="text-3xl font-extrabold leading-tight" style={{ color: "var(--text-primary)" }}>{nivel.nome}</p>
            <div className="mt-3 h-3 overflow-hidden rounded-full" role="progressbar" aria-label={`Temas completos en ${curso}`} aria-valuenow={nivel.pct} aria-valuemin={0} aria-valuemax={100} style={{ backgroundColor: "var(--bg-elevated)" }}>
              <div className="h-full rounded-full" style={{ width: `${nivel.pct}%`, background: `linear-gradient(90deg, ${v.escura}, ${v.cor})` }} />
            </div>
            <p className="mt-2 text-sm" style={{ color: "var(--text-secondary)" }}>
              <strong style={{ color: "var(--text-primary)" }}>{nivel.pct} % completado</strong>
              {nivel.proximo
                ? ` · ${nivel.proximo.faltan === 1 ? "falta 1 tema" : `faltan ${nivel.proximo.faltan} temas`} para ser ${nivel.proximo.nome}`
                : " · ¡llegaste al nivel más alto!"}
            </p>
          </div>
        </div>

        <ol className="mt-4 grid grid-cols-5 gap-1.5">
          {MARCA.nomesDeNivel.map((nome, i) => {
            const alcancado = i <= nivel.indice;
            const cor = NIVEIS[VISUAL_DO_NIVEL[i]].cor;
            return (
              <li key={nome} aria-current={i === nivel.indice ? "step" : undefined} className="min-w-0 text-center">
                <span aria-hidden="true" className="block h-1.5 rounded-full" style={{ backgroundColor: alcancado ? cor : "var(--border)" }} />
                <span className={`sr-only mt-1 sm:not-sr-only sm:block sm:text-xs ${i === nivel.indice ? "font-extrabold" : "font-medium"}`} style={{ color: alcancado ? "var(--text-primary)" : "var(--text-muted)" }}>{nome}</span>
              </li>
            );
          })}
        </ol>
        {/* No celular os cinco nomes não cabem: só o começo e o fim do caminho */}
        <div aria-hidden="true" className="mt-1 flex justify-between text-[11px] sm:hidden" style={{ color: "var(--text-muted)" }}>
          <span>{MARCA.nomesDeNivel[0]}</span>
          <span>{MARCA.nomesDeNivel[LIMIARES.length - 1]}</span>
        </div>
      </div>
    </section>
  );
}
