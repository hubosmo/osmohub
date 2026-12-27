"use client";

import { useState } from "react";
import { Check, ChevronRight } from "lucide-react";
import type { PrecosDaPortada } from "@/lib/brand";
import { enPesos, enlaceDelPedido, precioDe, type Plazo } from "@/lib/planes";

const PLAZOS: { id: Plazo; nome: string; detalhe: string }[] = [
  { id: "mensual", nome: "Mensual", detalhe: "Pagas mes a mes" },
  { id: "semestral", nome: "Semestral", detalhe: "Un solo pago, 6 meses" },
  { id: "anual", nome: "Anual", detalhe: "Un solo pago, 12 meses" },
];

const cartao = (ativo: boolean) =>
  `cursor-pointer rounded-2xl border p-4 text-left transition-transform duration-200 motion-safe:hover:-translate-y-0.5 ${ativo ? "border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_12%,var(--bg-surface))]" : "border-[var(--border)] bg-[var(--bg-surface)]"}`;

export function SelectorDePlanes({ cursos, precos, correo }: { cursos: { slug: string; nome: string; disponivel: boolean }[]; precos: PrecosDaPortada; correo: string }) {
  const [elegidos, setElegidos] = useState<string[]>(() => {
    const aVenda = cursos.filter((c) => c.disponivel);
    return aVenda.length === 1 ? [aVenda[0].slug] : [];
  });
  const [plazo, setPlazo] = useState<Plazo>("mensual");

  const nomes = cursos.filter((c) => elegidos.includes(c.slug)).map((c) => c.nome);
  const total = precioDe(precos, nomes.length, plazo);
  const mensaje = `Hola, quiero inscribirme en ${nomes.join(" y ")}, plan ${plazo}${total ? ` (${enPesos(total)})` : ""}. Mi correo es ${correo}.`;
  const href = nomes.length > 0 ? enlaceDelPedido(mensaje) : null;

  const alternar = (slug: string) => setElegidos((e) => (e.includes(slug) ? e.filter((x) => x !== slug) : [...e, slug]));

  return (
    <div className="flex flex-col gap-5">
      <fieldset>
        <legend className="mb-2 text-sm font-bold" style={{ color: "var(--text-primary)" }}>1. Elige tus materias</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {cursos.map((c) => {
            const ativo = elegidos.includes(c.slug);
            return (
              <button key={c.slug} type="button" data-som="cartao" aria-pressed={ativo} disabled={!c.disponivel} onClick={() => alternar(c.slug)} className={`${cartao(ativo)} flex items-center justify-between gap-3 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0`}>
                <span className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>{c.nome}</span>
                {!c.disponivel && <span className="ml-auto text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>Próximamente</span>}
                <span aria-hidden="true" className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${ativo ? "border-[var(--accent)] bg-[var(--accent)] text-white" : "border-[var(--border)] text-transparent"}`}>
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 text-sm font-bold" style={{ color: "var(--text-primary)" }}>2. Elige cómo pagar</legend>
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {PLAZOS.map((p) => {
            const valor = precioDe(precos, Math.max(elegidos.length, 1), p.id);
            return (
              <button key={p.id} type="button" data-som="cartao" aria-pressed={plazo === p.id} onClick={() => setPlazo(p.id)} className={`${cartao(plazo === p.id)} !px-2.5 sm:!px-4`}>
                <span className="block text-xs font-bold uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>{p.nome}</span>
                <span className="mt-1 block text-lg font-extrabold sm:text-xl tabular-nums" style={{ color: "var(--text-primary)" }}>{valor ? enPesos(valor) : "Consultar"}</span>
                <span className="block text-[11px]" style={{ color: "var(--text-muted)" }}>{p.detalhe}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {href ? (
        <a href={href} target="_blank" rel="noopener noreferrer" data-som="clique" className="btn-capa flex items-center justify-center gap-1 rounded-full bg-[var(--accent)] px-6 py-3.5 text-sm font-bold uppercase tracking-wide text-white no-underline">
          Quiero inscribirme <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </a>
      ) : (
        <p className="rounded-full border border-[var(--border)] px-6 py-3.5 text-center text-sm" style={{ color: "var(--text-muted)" }}>Elige al menos una materia</p>
      )}
      <p className="text-center text-xs" style={{ color: "var(--text-muted)" }}>Se abre WhatsApp con tu pedido. Activamos tu acceso cuando se confirme el pago.</p>
    </div>
  );
}
