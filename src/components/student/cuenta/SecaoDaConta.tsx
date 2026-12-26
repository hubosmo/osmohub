import type { ReactNode } from "react";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { cascata } from "@/lib/motion";

// Um quadro da página «Mi cuenta»
export function SecaoDaConta({ titulo, ordem, children }: { titulo: string; ordem: number; children: ReactNode }) {
  return (
    <section className="entra rounded-xl border border-[var(--border)] p-4 sm:p-5" style={{ ...VIDRO_FOSCO, ...cascata(ordem) }}>
      <h2 className="mb-3 text-xs font-bold uppercase tracking-widest" style={{ color: "var(--text-muted)" }}>{titulo}</h2>
      {children}
    </section>
  );
}
