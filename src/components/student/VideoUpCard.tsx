import Link from "next/link";
import { CapaReflexo } from "@/components/student/CapaReflexo";
import { PortadaMateria } from "@/components/student/PortadaMateria";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { corValida } from "@/lib/brand";
import { corLegivel } from "@/lib/cor";
import { cascata } from "@/lib/motion";
import { duracaoTotal, type ResumoUp } from "@/lib/videos-ruta";

// Card de uma UP em /videos: capa, quantos vídeos e quanto já viu; leva à lista da UP
export function VideoUpCard({ up, ordem }: { up: ResumoUp; ordem: number }) {
  const fracao = up.total > 0 ? up.vistos / up.total : 0;
  const primeira = corValida(up.materias[0]?.cor);

  return (
    <Link
      href={`/videos/up/${up.slug}`}
      data-som="cartao"
      className="entra group flex flex-col overflow-hidden rounded-xl border border-[var(--border)] no-underline transition-all duration-150 hover:-translate-y-0.5"
      style={{ ...VIDRO_FOSCO, ...cascata(ordem) }}
    >
      <div className="relative aspect-video w-full overflow-hidden">
        <PortadaMateria materia={up.materias[0]?.nome ?? up.nome} cor={primeira ? corLegivel(primeira) : "var(--accent)"} centrada />
        {up.thumbnail && (
          // eslint-disable-next-line @next/next/no-img-element -- miniatura externa do provedor, proporção definida pelo contêiner
          <img src={up.thumbnail} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
        )}
        <CapaReflexo ordem={ordem} />
        <span className="absolute inset-x-0 bottom-0 h-1 bg-black/50" role="progressbar" aria-label="Videos vistos" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(fracao * 100)}>
          <span className="block h-full" style={{ width: `${fracao * 100}%`, backgroundColor: "var(--cor-player)" }} />
        </span>
      </div>
      <div className="min-w-0 p-3">
        <p className="truncate text-sm font-bold" style={{ color: "var(--text-primary)" }}>{up.nome}</p>
        <p className="mt-0.5 text-[11px]" style={{ color: "var(--text-muted)" }}>
          {up.materias.length} materia{up.materias.length !== 1 ? "s" : ""} · {up.vistos}/{up.total} visto{up.vistos !== 1 ? "s" : ""}{up.duracao > 0 ? ` · ${duracaoTotal(up.duracao)}` : ""}
        </p>
      </div>
    </Link>
  );
}
