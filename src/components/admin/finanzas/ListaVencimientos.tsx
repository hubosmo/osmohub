"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";
import type { Vencimiento } from "@/lib/db/finanzas";
import { Etiqueta, Vacio } from "./Seccion";
import { fecha } from "./formato";

const DIA = 86_400_000;
const FILTROS = [{ dias: 7, rotulo: "7 días" }, { dias: 30, rotulo: "30 días" }] as const;
// A seção mostra poucos; o resto fica na página Accesos, que tem os mesmos filtros com paginação
const MOSTRAR = 8;

function situacao(v: Vencimiento) {
  if (v.renuevaSolo) return <Etiqueta cor="var(--success)">Se renueva solo</Etiqueta>;
  if (v.manual) return <Etiqueta cor="var(--text-muted)">Acceso manual</Etiqueta>;
  return <Etiqueta cor="var(--warning)">Debe renovar</Etiqueta>;
}

function lembrete(v: Vencimiento, venceu: boolean): string {
  const assunto = venceu ? "Tu acceso venció" : "Tu acceso está por vencer";
  const corpo = venceu
    ? `Hola ${v.nome}, tu acceso a ${v.materias.join(", ")} venció el ${fecha(v.venceEm)}. Si quieres seguir estudiando, puedes renovarlo desde Planes.`
    : `Hola ${v.nome}, tu acceso a ${v.materias.join(", ")} vence el ${fecha(v.venceEm)}. Para no perderlo, puedes renovarlo desde Planes.`;
  return `mailto:${v.email}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
}

function Fila({ v, agora, venceu }: { v: Vencimiento; agora: number; venceu: boolean }) {
  const dias = Math.ceil((v.venceEm.getTime() - agora) / DIA);
  const quando = venceu ? `Venció el ${fecha(v.venceEm)}` : dias <= 1 ? "Vence hoy o mañana" : `Vence en ${dias} días · ${fecha(v.venceEm)}`;
  return (
    <li className="flex items-center gap-3 rounded-lg px-3 py-2.5" style={{ border: "1px solid var(--border)" }}>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium" style={{ color: "var(--text-primary)" }}>{v.nome}</p>
        <p className="truncate text-xs" style={{ color: "var(--text-muted)" }}>{v.materias.join(", ")}</p>
        <div className="mt-1 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px]" style={{ color: "var(--text-secondary)" }}>{quando}</span>
          {!venceu && situacao(v)}
        </div>
      </div>
      {!v.renuevaSolo && (
        <a href={lembrete(v, venceu)} aria-label={`Escribir a ${v.nome}`} className="btn-capa flex h-9 w-9 shrink-0 items-center justify-center rounded-lg" style={{ border: "1px solid var(--border)", color: "var(--text-secondary)" }}>
          <Mail className="h-4 w-4" />
        </a>
      )}
    </li>
  );
}

// Próximos vencimentos com filtro de 7 ou 30 dias, e quem venceu no período sem renovar (até 50 vêm do servidor)
export function ListaVencimientos({ proximos, vencidos, agora }: { proximos: Vencimiento[]; vencidos: { total: number; lista: Vencimiento[] }; agora: number }) {
  const [dias, setDias] = useState<number>(7);
  const [verVencidos, setVerVencidos] = useState(false);
  const [soDevem, setSoDevem] = useState(false);
  const proximosVisiveis = soDevem ? proximos.filter((v) => !v.renuevaSolo && !v.manual) : proximos;
  const lista = verVencidos ? vencidos.lista : proximosVisiveis.filter((v) => v.venceEm.getTime() - agora <= dias * DIA);
  const total = verVencidos ? vencidos.total : lista.length;

  return (
    <div className="flex flex-col gap-3">
      <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Filtrar vencimientos">
        {FILTROS.map((f) => (
          <Chip key={f.dias} ativo={!verVencidos && dias === f.dias} onClick={() => { setVerVencidos(false); setDias(f.dias); }}>
            {f.rotulo} ({proximosVisiveis.filter((v) => v.venceEm.getTime() - agora <= f.dias * DIA).length})
          </Chip>
        ))}
        <Chip ativo={verVencidos} onClick={() => setVerVencidos(true)}>Vencidos sin renovar ({vencidos.total})</Chip>
        {!verVencidos && <Chip ativo={soDevem} onClick={() => setSoDevem((v) => !v)}>Solo deben renovar</Chip>}
      </div>
      {lista.length === 0 ? (
        <Vacio>{verVencidos ? "Nadie dejó vencer su acceso en este período." : `Nadie vence en los próximos ${dias} días.`}</Vacio>
      ) : (
        <ul className="flex flex-col gap-2">
          {lista.slice(0, MOSTRAR).map((v) => <Fila key={`${v.email}-${v.venceEm.getTime()}`} v={v} agora={agora} venceu={verVencidos} />)}
        </ul>
      )}
      {total > MOSTRAR && (
        <Link href={`/admin/accesos?filtro=${verVencidos ? "vencidos" : "vencen"}`} className="self-center text-sm font-semibold" style={{ color: "var(--accent)" }}>
          Ver {verVencidos ? "todos los vencidos" : "todos"} ({total}) en Accesos →
        </Link>
      )}
    </div>
  );
}

function Chip({ ativo, onClick, children }: { ativo: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={ativo}
      className="shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-colors"
      style={{
        color: ativo ? "var(--accent)" : "var(--text-secondary)",
        backgroundColor: ativo ? "color-mix(in srgb, var(--accent) 12%, transparent)" : "transparent",
        border: `1px solid ${ativo ? "var(--accent)" : "var(--border)"}`,
      }}
    >
      {children}
    </button>
  );
}
