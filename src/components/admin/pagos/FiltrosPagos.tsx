"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Download, Loader2, Search } from "lucide-react";
import {
  GRUPOS, MOEDAS_PAGO, PERIODOS_PAGO, PLAZOS_PAGO, ROTULO_GRUPO, ROTULO_PERIODO, enlaceCsv, enlacePagos, type FiltrosPago, type GrupoPago,
} from "@/lib/pagos-filtros";

const CAMPO = "rounded-lg px-3 py-2 text-sm outline-none";
const ESTILO = { backgroundColor: "var(--bg-base)", border: "1px solid var(--border)", color: "var(--text-primary)" } as const;
const PLAN: Record<string, string> = { "": "Todos los planes", mensual: "Mensual", semestral: "Semestral", anual: "Anual" };
const MONEDA: Record<string, string> = { "": "Todas las monedas", ARS: "Pesos", BRL: "Reales" };

export function FiltrosPagos({ filtros, contagem }: { filtros: FiltrosPago; contagem: Record<GrupoPago, number> }) {
  const router = useRouter();
  const [texto, setTexto] = useState(filtros.busca);
  const [carregando, iniciar] = useTransition();
  const ir = (f: FiltrosPago) => iniciar(() => router.replace(enlacePagos(f), { scroll: false }));

  // Busca no servidor 300 ms depois da última tecla
  useEffect(() => {
    if (texto.trim() === filtros.busca) return;
    const espera = setTimeout(() => iniciar(() => router.replace(enlacePagos({ ...filtros, busca: texto.trim() }), { scroll: false })), 300);
    return () => clearTimeout(espera);
  }, [texto, filtros, router]);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-0 flex-1 basis-full sm:basis-64">
          <span className="sr-only">Buscar por nombre o correo</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: "var(--text-muted)" }} aria-hidden="true" />
          <input type="search" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar por nombre o correo…" className={`${CAMPO} w-full pl-9 pr-9`} style={ESTILO} />
          {carregando && <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin" style={{ color: "var(--text-muted)" }} aria-hidden="true" />}
        </label>
        <select aria-label="Período" value={filtros.periodo} onChange={(e) => ir({ ...filtros, periodo: e.target.value as FiltrosPago["periodo"] })} className={`${CAMPO} flex-1 sm:flex-none`} style={ESTILO}>
          {PERIODOS_PAGO.map((p) => <option key={p} value={p}>{ROTULO_PERIODO[p]}</option>)}
        </select>
        <select aria-label="Moneda" value={filtros.moeda} onChange={(e) => ir({ ...filtros, moeda: e.target.value })} className={`${CAMPO} flex-1 sm:flex-none`} style={ESTILO}>
          {MOEDAS_PAGO.map((m) => <option key={m} value={m}>{MONEDA[m]}</option>)}
        </select>
        <select aria-label="Plan" value={filtros.plazo} onChange={(e) => ir({ ...filtros, plazo: e.target.value })} className={`${CAMPO} flex-1 sm:flex-none`} style={ESTILO}>
          {PLAZOS_PAGO.map((p) => <option key={p} value={p}>{PLAN[p]}</option>)}
        </select>
        {/* Link comum (não do Next): a resposta é um arquivo para baixar */}
        <a href={enlaceCsv(filtros)} className="btn-capa inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold sm:flex-none" style={{ border: "1px solid var(--border)", color: "var(--text-secondary)", backgroundColor: "var(--bg-surface)" }}>
          <Download className="h-4 w-4" aria-hidden="true" /> Exportar CSV
        </a>
      </div>

      <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Filtrar por estado">
        {GRUPOS.map((g) => {
          const ativo = g === filtros.grupo;
          return (
            <Link
              key={g}
              href={enlacePagos({ ...filtros, grupo: g })}
              scroll={false}
              aria-current={ativo ? "page" : undefined}
              className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-colors"
              style={{
                color: ativo ? "var(--accent)" : "var(--text-secondary)",
                backgroundColor: ativo ? "color-mix(in srgb, var(--accent) 12%, transparent)" : "var(--bg-surface)",
                border: `1px solid ${ativo ? "var(--accent)" : "var(--border)"}`,
              }}
            >
              {ROTULO_GRUPO[g]}
              <span className="tabular-nums" style={{ color: ativo ? "var(--accent)" : "var(--text-muted)" }}>{contagem[g]}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
