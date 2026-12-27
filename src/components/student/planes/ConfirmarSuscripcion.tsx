"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { CalendarX2, CreditCard, Lock, Mail, RefreshCw } from "lucide-react";
import { ArteDaMateria } from "@/components/marketing/ArteDaMateria";
import type { MateriaDoPlano } from "@/components/marketing/MontePlano";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { Modal } from "@/components/ui/Modal";
import { suscribirseConMercadoPago } from "@/lib/actions/suscripciones";

export type PedidoMensual = { slugs: string[]; materias: MateriaDoPlano[]; valor: string };

interface Props {
  pedido: PedidoMensual | null;
  // E-mail da conta na plataforma: o mais provável de ser também o do Mercado Pago
  correo: string;
  onFechar: () => void;
}

const PASSOS = [
  { Icone: Mail, titulo: "Confirma tu correo", texto: "El de tu cuenta de Mercado Pago." },
  { Icone: CreditCard, titulo: "Autoriza en Mercado Pago", texto: "Se cobra hoy y después una vez por mes." },
  { Icone: CalendarX2, titulo: "Cancela cuando quieras", texto: "En «Tu suscripción». El acceso sigue hasta el final del mes pagado." },
];

// Antes do débito automático: o Mercado Pago só aprova a cobrança se o e-mail for o da conta dele que vai pagar.
// O aluno confere (ou troca) o e-mail e segue para autorizar no Mercado Pago
export function ConfirmarSuscripcion({ pedido, correo, onFechar }: Props) {
  // Só o que foi digitado; enquanto nada foi digitado, vale o e-mail da conta
  const [digitado, setDigitado] = useState<string | null>(null);
  const [abrindo, setAbrindo] = useState(false);
  const [erro, setErro] = useState("");
  const email = digitado ?? correo;
  const capas = pedido?.materias ?? [];

  function fechar() {
    if (abrindo) return;
    setErro("");
    setDigitado(null);
    onFechar();
  }

  async function seguir(e: React.FormEvent) {
    e.preventDefault();
    if (!pedido || abrindo) return;
    setErro("");
    setAbrindo(true);
    const r: { url?: string; erro?: string } = await suscribirseConMercadoPago(pedido.slugs, email)
      .catch(() => ({ erro: "No pudimos iniciar la suscripción. Intenta nuevamente." }));
    if (r.url) return window.location.assign(r.url);
    setErro(r.erro ?? "No pudimos iniciar la suscripción. Intenta nuevamente.");
    setAbrindo(false);
  }

  if (typeof document === "undefined") return null;

  // No <body>: dentro do carrinho, o vidro fosco prenderia a janela a ele
  return createPortal(
    <Modal
      open={!!pedido}
      onClose={fechar}
      label="Débito automático mensual"
      maxWidth="max-w-md"
      blurBackdrop
      corDoFundo="rgba(0,0,0,0.7)"
      containerClassName="items-start pt-24 [@media(max-height:700px)]:overflow-y-auto"
      panelClassName="relative my-auto !rounded-3xl"
      panelStyle={{ border: "1px solid color-mix(in srgb, var(--accent) 70%, transparent)", boxShadow: "0 0 50px color-mix(in srgb, var(--accent) 35%, transparent)" }}
    >
      <form onSubmit={seguir} className="relative flex flex-col gap-5 px-5 pb-5 sm:px-6">
        {/* As capas do plano saem da borda, como um leque */}
        <div aria-hidden="true" className="-mt-16 flex justify-center">
          {capas.map((m, i) => (
            <span
              key={m.nome}
              className="block aspect-[9/16] w-20 overflow-hidden rounded-xl border-2 shadow-xl"
              style={{
                borderColor: "var(--bg-surface)",
                rotate: `${(i - (capas.length - 1) / 2) * 8}deg`,
                marginLeft: i ? "-1.25rem" : 0,
                backgroundColor: "var(--bg-surface)",
              }}
            >
              <ArteDaMateria materia={m} />
            </span>
          ))}
        </div>

        <div className="flex flex-col items-center gap-1 text-center">
          <span className="flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider" style={{ color: "var(--accent)", backgroundColor: "color-mix(in srgb, var(--accent) 12%, transparent)" }}>
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Débito automático
          </span>
          <h2 className="mt-1 text-lg font-bold" style={{ color: "var(--text-primary)" }}>{capas.map((m) => m.nome).join(" y ")}</h2>
          {pedido && (
            <p style={{ color: "var(--text-primary)" }}>
              <span className="text-3xl font-extrabold tabular-nums">{pedido.valor}</span>
              <span className="text-sm font-semibold" style={{ color: "var(--text-secondary)" }}> /mes</span>
            </p>
          )}
        </div>

        <ol className="flex flex-col gap-3">
          {PASSOS.map(({ Icone, titulo, texto }) => (
            <li key={titulo} className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: "color-mix(in srgb, var(--accent) 14%, transparent)" }}>
                <Icone className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              </span>
              <span className="min-w-0 pt-0.5">
                <span className="block text-sm font-semibold" style={{ color: "var(--text-primary)" }}>{titulo}</span>
                <span className="block text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>{texto}</span>
              </span>
            </li>
          ))}
        </ol>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="correo-mercado-pago" className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
            Correo de tu cuenta de Mercado Pago
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: "var(--text-muted)" }} aria-hidden="true" />
            <input
              id="correo-mercado-pago"
              type="email"
              required
              value={email}
              onChange={(e) => { setDigitado(e.target.value); setErro(""); }}
              autoComplete="email"
              className="w-full rounded-xl border py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[var(--accent)]"
              style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-elevated)", color: "var(--text-primary)" }}
            />
          </div>
          <p className="text-[11px] leading-snug" style={{ color: "var(--warning)" }}>
            Tiene que ser el mismo con el que entras a Mercado Pago. Si no coincide, Mercado Pago rechaza el cobro.
          </p>
        </div>

        {erro && <p role="alert" className="text-xs" style={{ color: "var(--error)" }}>{erro}</p>}

        <div className="flex flex-col gap-2">
          <LoadingButton type="submit" loading={abrindo} loadingText="Yendo a Mercado Pago…" className="!rounded-full py-3 text-base font-bold">
            Ir a Mercado Pago <span className="btn-seta" aria-hidden="true">→</span>
          </LoadingButton>
          <button type="button" onClick={fechar} disabled={abrindo} className="py-1.5 text-sm font-semibold transition-opacity hover:opacity-75 disabled:opacity-50" style={{ color: "var(--text-secondary)" }}>
            Volver
          </button>
          <p className="flex items-center justify-center gap-1.5 text-[11px]" style={{ color: "var(--text-muted)" }}>
            <Lock className="h-3 w-3" aria-hidden="true" /> Pago seguro procesado por Mercado Pago
          </p>
        </div>
      </form>
    </Modal>,
    document.body,
  );
}
