"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Search } from "lucide-react";
import type { FiltroAcceso } from "@/lib/db/accesos-lista";
import { CAMPO, ESTILO_CAMPO } from "./FormularioAcceso";
import { enlaceAccesos } from "./enlace";

const ROTULO: Record<FiltroAcceso, string> = {
  todos: "Todos", activos: "Activos", vencen: "Vencen pronto", vencidos: "Vencidos", pagos: "Pagos", manuales: "Manuales", debito: "Débito automático",
};

export function FiltrosAccesos({ filtro, busca, contagem }: { filtro: FiltroAcceso; busca: string; contagem: Record<FiltroAcceso, number> }) {
  const router = useRouter();
  const [texto, setTexto] = useState(busca);
  const [buscando, iniciar] = useTransition();

  // Busca no servidor 300 ms depois da última tecla
  useEffect(() => {
    if (texto.trim() === busca.trim()) return;
    const espera = setTimeout(() => iniciar(() => router.replace(enlaceAccesos(filtro, texto), { scroll: false })), 300);
    return () => clearTimeout(espera);
  }, [texto, busca, filtro, router]);

  return (
    <div className="flex flex-col gap-3">
      <label className="relative block w-full sm:max-w-sm">
        <span className="sr-only">Buscar por nombre o correo</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: "var(--text-muted)" }} aria-hidden="true" />
        <input type="search" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar por nombre o correo…" className={`${CAMPO} pl-9 pr-9`} style={ESTILO_CAMPO} />
        {buscando && <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin" style={{ color: "var(--text-muted)" }} aria-hidden="true" />}
      </label>

      {/* Bolhas roláveis no celular, quebram linha no computador */}
      <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0" role="group" aria-label="Filtrar alumnos">
        {(Object.keys(ROTULO) as FiltroAcceso[]).map((f) => {
          const ativo = f === filtro;
          return (
            <Link
              key={f}
              href={enlaceAccesos(f, busca)}
              scroll={false}
              aria-current={ativo ? "page" : undefined}
              className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-colors"
              style={{
                color: ativo ? "var(--accent)" : "var(--text-secondary)",
                backgroundColor: ativo ? "color-mix(in srgb, var(--accent) 12%, transparent)" : "var(--bg-surface)",
                border: `1px solid ${ativo ? "var(--accent)" : "var(--border)"}`,
              }}
            >
              {ROTULO[f]}
              <span className="tabular-nums" style={{ color: ativo ? "var(--accent)" : "var(--text-muted)" }}>{contagem[f]}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
