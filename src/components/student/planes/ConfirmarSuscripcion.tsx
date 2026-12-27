"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { RefreshCw } from "lucide-react";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { Modal } from "@/components/ui/Modal";
import { suscribirseConMercadoPago } from "@/lib/actions/suscripciones";

export type PedidoMensual = { slugs: string[]; nomes: string[]; valor: string };

interface Props {
  pedido: PedidoMensual | null;
  // E-mail da conta na plataforma: o mais provável de ser também o do Mercado Pago
  correo: string;
  onFechar: () => void;
}

// Antes do débito automático: o Mercado Pago só aprova a cobrança se o e-mail for o da conta dele que vai pagar.
// O aluno confere (ou troca) o e-mail e segue para autorizar no Mercado Pago
export function ConfirmarSuscripcion({ pedido, correo, onFechar }: Props) {
  // Só o que foi digitado; enquanto nada foi digitado, vale o e-mail da conta
  const [digitado, setDigitado] = useState<string | null>(null);
  const [abrindo, setAbrindo] = useState(false);
  const [erro, setErro] = useState("");
  const email = digitado ?? correo;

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
    <Modal open={!!pedido} onClose={fechar} label="Suscripción mensual">
      <form onSubmit={seguir} className="flex flex-col gap-4 p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: "color-mix(in srgb, var(--accent) 15%, transparent)" }}>
            <RefreshCw className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>Débito automático mensual</h2>
            {pedido && <p className="text-sm" style={{ color: "var(--text-secondary)" }}>{pedido.nomes.join(" y ")} · {pedido.valor} por mes</p>}
          </div>
        </div>

        <label className="flex flex-col gap-1 text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>
          Correo de tu cuenta de Mercado Pago
          <input
            id="correo-mercado-pago"
            type="email"
            required
            value={email}
            onChange={(e) => { setDigitado(e.target.value); setErro(""); }}
            autoComplete="email"
            className="rounded-lg border px-3 py-2 text-sm"
            style={{ borderColor: "var(--border)", backgroundColor: "var(--bg-elevated)", color: "var(--text-primary)" }}
          />
        </label>

        <ul className="flex list-disc flex-col gap-1 pl-4 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          <li>Tiene que ser el mismo correo con el que entras a Mercado Pago: si no coincide, Mercado Pago rechaza el cobro.</li>
          <li>Se cobra hoy y después una vez por mes, en la tarjeta que elijas en Mercado Pago.</li>
          <li>Puedes cancelar cuando quieras en «Tu suscripción». Tu acceso sigue hasta el final del mes pagado.</li>
        </ul>

        {erro && <p role="alert" className="text-xs" style={{ color: "var(--error)" }}>{erro}</p>}

        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <LoadingButton variant="secondary" disabled={abrindo} onClick={fechar} className="py-2.5">Volver</LoadingButton>
          <LoadingButton type="submit" loading={abrindo} loadingText="Abriendo Mercado Pago…" className="py-2.5">Ir a Mercado Pago</LoadingButton>
        </div>
      </form>
    </Modal>,
    document.body,
  );
}
