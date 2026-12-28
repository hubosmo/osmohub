"use client";

import { Dica } from "@/components/ui/Dica";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useLocalStorageValue } from "@/hooks/useStoredValue";
import { MARCA } from "@/lib/brand";
import { GRUPOS_ADMIN, itemAtivo } from "./admin-nav";

// Menu lateral do admin, recolhível: no modo recolhido mostra só os ícones (o nome vira dica ao passar o mouse).
// A escolha fica salva no navegador (ADR 0013). No celular some e o menu vira a gaveta de AdminMenuMovil.
export function AdminSidebar() {
  const pathname = usePathname();
  const [guardado, guardar] = useLocalStorageValue("osmo-admin-sidebar");
  const recogido = guardado === "recogido";

  const itemClase = `flex items-center rounded-lg py-2.5 text-sm font-medium transition-colors ${recogido ? "justify-center px-0" : "gap-3 px-3"}`;

  return (
    <aside
      className="hidden shrink-0 flex-col border-r md:flex border-border bg-bg-surface transition-[width] duration-200"
      style={{ width: recogido ? "4rem" : "15rem" }}
    >
      <div className={`flex h-16 items-center border-b border-border ${recogido ? "justify-center px-0" : "px-6"}`}>
        <Link href="/admin" className="text-xl font-bold text-accent-brand" title={`${MARCA.nome} Admin`}>
          {recogido ? MARCA.nome[0] : <>{MARCA.nome} <span className="text-xs text-text-muted font-normal ml-1">Admin</span></>}
        </Link>
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-2 pt-4">
        {GRUPOS_ADMIN.map((grupo, g) => (
          <div key={grupo.titulo} className={`flex flex-col gap-1 ${g ? "mt-4" : ""}`}>
            {/* Recolhido, o título vira uma linha */}
            {recogido
              ? g > 0 && <div className="mx-2 mb-1 border-t border-border" />
              : <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-text-muted">{grupo.titulo}</p>}
            {grupo.itens.map(({ href, label, icon: Icon }) => (
          <Dica key={href} texto={recogido ? label : undefined} lado="direita" className="block">
            <Link
              href={href}
              aria-label={label}
              aria-current={itemAtivo(pathname, href) ? "page" : undefined}
              className={`${itemClase} ${itemAtivo(pathname, href) ? "bg-bg-elevated text-text-primary" : "text-text-secondary"} hover:bg-bg-elevated hover:text-text-primary`}
            >
              <Icon className="h-5 w-5 shrink-0" />
              {!recogido && label}
            </Link>
          </Dica>
            ))}
          </div>
        ))}
      </nav>

      <div className="flex flex-col gap-1 border-t border-border p-2">
        <Dica texto={recogido ? "Volver a la plataforma" : undefined} lado="direita" className="block">
          <Link
            href="/dashboard"
            aria-label="Volver a la plataforma"
            className={`${itemClase} text-muted-foreground hover:bg-accent/40 hover:text-foreground`}
          >
            <ArrowLeft className="h-5 w-5 shrink-0" />
            {!recogido && "Volver a la plataforma"}
          </Link>
        </Dica>
        <Dica texto={recogido ? "Expandir menú" : undefined} lado="direita" className="block">
          <button
            type="button"
            onClick={() => guardar(recogido ? "expandido" : "recogido")}
            aria-label={recogido ? "Expandir menú" : "Recoger menú"}
            aria-expanded={!recogido}
            className={`${itemClase} text-text-muted hover:bg-bg-elevated hover:text-text-primary`}
          >
            {recogido ? <PanelLeftOpen className="h-5 w-5 shrink-0" /> : <PanelLeftClose className="h-5 w-5 shrink-0" />}
            {!recogido && "Recoger menú"}
          </button>
        </Dica>
      </div>
    </aside>
  );
}
