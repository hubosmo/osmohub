import { ThemeAwareCapa } from "@/components/student/ThemeAwareCapa";
import { CapaReflexo } from "@/components/student/CapaReflexo";
import { fonteCapa } from "@/components/student/fonte-capa";
import { cascata } from "@/lib/motion";
import type { UnidadePublica } from "@/lib/db/portada";

// Capa em formato stories, com os mesmos efeitos das capas de dentro da plataforma (entrada, contorno e reflexo).
// A que ainda não foi publicada fica apagada, com "Próximamente"
export function CartaoDaUnidade({ unidade, ordem, cor, onAbrir }: { unidade: UnidadePublica; ordem: number; cor: string; onAbrir: () => void }) {
  const { nome, publicado } = unidade;
  const vertical = !!(unidade.capa_vertical_url || unidade.capa_vertical_url_light);

  return (
    <button
      type="button"
      onClick={onAbrir}
      aria-label={publicado ? nome : `${nome}, próximamente`}
      aria-haspopup="dialog"
      data-som="cartao"
      className="entra group relative block aspect-[9/16] w-full cursor-pointer snap-start overflow-hidden rounded-2xl border border-[var(--border)] transition-transform duration-300 hover:-translate-y-1.5"
      style={{ backgroundColor: "var(--bg-surface)", ...cascata(ordem + 1) }}
    >
      {vertical ? (
        <ThemeAwareCapa capaUrlDark={unidade.capa_vertical_url} capaUrlLight={unidade.capa_vertical_url_light} alt="" className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${publicado ? "" : "opacity-40 grayscale"}`} />
      ) : (
        <span className="flex h-full w-full items-center justify-center px-2" style={{ background: `linear-gradient(160deg, color-mix(in srgb, ${cor} ${publicado ? 25 : 8}%, transparent), color-mix(in srgb, ${cor} ${publicado ? 60 : 22}%, transparent))` }}>
          <span className={`${fonteCapa.className} text-3xl`} style={{ color: publicado ? "var(--text-primary)" : "var(--text-muted)" }}>{nome}</span>
        </span>
      )}
      <CapaReflexo ordem={ordem} />
      {!publicado && (
        <span className="absolute inset-x-0 bottom-0 py-2 text-[11px] font-semibold uppercase tracking-wider text-white" style={{ background: "linear-gradient(to top, var(--capa-overlay), transparent)" }}>
          Próximamente
        </span>
      )}
    </button>
  );
}
