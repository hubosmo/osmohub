import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function BotonInscribirse() {
  return (
    <Link
      href="/planes"
      data-som="clique"
      className="btn-capa inline-flex items-center justify-center gap-1 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-bold uppercase tracking-wide text-white no-underline"
    >
      Inscribirme
      <ChevronRight className="h-4 w-4" aria-hidden="true" />
    </Link>
  );
}
