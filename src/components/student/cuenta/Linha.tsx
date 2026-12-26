import type { ReactNode } from "react";
import { ChevronRight, type LucideIcon } from "lucide-react";

// Linha de menu dos quadros de «Mi cuenta»: a mesma cara para link, botão e chave
export const LINHA = "flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-2 text-left text-sm font-medium no-underline transition-colors hover:bg-[var(--bg-elevated)]";
export const COR_LINHA = { color: "var(--text-primary)" };

export function ConteudoDaLinha({ icone: Icone, children, fim }: { icone: LucideIcon; children: ReactNode; fim?: ReactNode }) {
  return (
    <>
      <Icone className="h-4 w-4 shrink-0" style={{ color: "var(--text-muted)" }} aria-hidden="true" />
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {fim ?? <ChevronRight className="h-4 w-4 shrink-0" style={{ color: "var(--text-muted)" }} aria-hidden="true" />}
    </>
  );
}
