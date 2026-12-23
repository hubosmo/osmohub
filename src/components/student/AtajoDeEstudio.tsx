import Link from "next/link";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";

// Card de atalho do alto de «Cuestionarios» e «Videos»: etiqueta, título, linha de detalhe e um botão de pílula.
// `miniatura` (opcional) vai à esquerda do texto, ex.: a capa do vídeo em tamanho pequeno
export function AtajoDeEstudio({ href, icone, etiqueta, titulo, detalle, accion, miniatura }: {
  href: string; icone: React.ReactNode; etiqueta: string; titulo: string; detalle: string; accion: string; miniatura?: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      data-som="cartao"
      className="group flex items-center gap-3 rounded-xl border border-[var(--border)] px-4 py-3 no-underline transition-transform duration-200 motion-safe:hover:-translate-y-0.5"
      style={VIDRO_FOSCO}
    >
      {miniatura}
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest" style={{ color: "var(--accent)" }}>{icone}{etiqueta}</p>
        <p className="mt-1 truncate text-sm font-bold" style={{ color: "var(--text-primary)" }}>{titulo}</p>
        <p className="truncate text-[11px]" style={{ color: "var(--text-muted)" }}>{detalle}</p>
      </div>
      <span className="btn-capa shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold text-white" style={{ backgroundColor: "var(--accent)" }}>{accion}</span>
    </Link>
  );
}
