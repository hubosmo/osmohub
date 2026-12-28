"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { Check, Copy, IdCard, Lock, QrCode } from "lucide-react";
import type { MateriaDoPlano } from "@/components/marketing/MontePlano";
import { LoadingButton } from "@/components/ui/LoadingButton";
import { Modal } from "@/components/ui/Modal";
import { estadoDoPix, pagarConPix, type PixGerado } from "@/lib/actions/pagos-pix";
import { cpfValido, mascararCpf } from "@/lib/cpf";
import type { Plazo } from "@/lib/planes";

export type PedidoPix = { slugs: string[]; materias: MateriaDoPlano[]; periodo: Plazo; valor: string };

interface Props {
  pedido: PedidoPix | null;
  onFechar: () => void;
}

const COMO: Record<Plazo, string> = { mensual: "1 mes de acceso", semestral: "6 meses de acceso", anual: "12 meses de acceso" };
// De quanto em quanto tempo a janela pergunta se o Pix já foi pago, e por quanto tempo no máximo
const INTERVALO_MS = 5000;
const LIMITE_MS = 20 * 60 * 1000;

const reais = (n: number) => `R$ ${n.toLocaleString("es-AR")}`;

// Pix em reais: o aluno informa o CPF (o Asaas exige), recebe o QR e o código copia e cola, e a janela confere o
// pagamento sozinha até ele cair. Fechar não cancela nada: se pagar depois, o aviso do Asaas libera o acesso
export function PagarConPix({ pedido, onFechar }: Props) {
  const router = useRouter();
  const [cpf, setCpf] = useState("");
  const [gerando, setGerando] = useState(false);
  const [erro, setErro] = useState("");
  const [pix, setPix] = useState<PixGerado | null>(null);
  const [pago, setPago] = useState(false);
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    if (!pix || pago) return;
    const inicio = Date.now();
    const timer = setInterval(async () => {
      if (Date.now() - inicio > LIMITE_MS) return clearInterval(timer);
      const r = await estadoDoPix(pix.pagoId).catch(() => null);
      if (r?.status === "aprobado") {
        clearInterval(timer);
        setPago(true);
        router.refresh();
      }
    }, INTERVALO_MS);
    return () => clearInterval(timer);
  }, [pix, pago, router]);

  function fechar() {
    if (gerando) return;
    setErro("");
    setPix(null);
    setPago(false);
    setCopiado(false);
    onFechar();
  }

  async function gerar(e: React.FormEvent) {
    e.preventDefault();
    if (!pedido || gerando) return;
    if (!cpfValido(cpf)) return setErro("Revisa tu CPF: los números no coinciden.");
    setErro("");
    setGerando(true);
    const r = await pagarConPix(pedido.slugs, pedido.periodo, cpf).catch(() => ({ erro: "No pudimos generar el Pix. Intenta nuevamente.", pix: undefined }));
    if (r.pix) setPix(r.pix);
    else setErro(r.erro ?? "No pudimos generar el Pix. Intenta nuevamente.");
    setGerando(false);
  }

  async function copiar() {
    if (!pix) return;
    try {
      await navigator.clipboard.writeText(pix.copiaECola);
      setCopiado(true);
    } catch {
      setErro("No pudimos copiar. Selecciona el código y cópialo a mano.");
    }
  }

  if (typeof document === "undefined") return null;
  const nomes = pedido?.materias.map((m) => m.nome).join(" y ") ?? "";
  const campo = { borderColor: "var(--border)", backgroundColor: "var(--bg-elevated)", color: "var(--text-primary)" };

  // No <body>: dentro do carrinho, o vidro fosco prenderia a janela a ele
  return createPortal(
    <Modal
      open={!!pedido}
      onClose={fechar}
      label="Pagar con Pix"
      maxWidth="max-w-md"
      blurBackdrop
      corDoFundo="rgba(0,0,0,0.7)"
      containerClassName="[@media(max-height:760px)]:overflow-y-auto"
      panelClassName="relative my-auto !rounded-3xl"
      panelStyle={{ border: "1px solid color-mix(in srgb, var(--accent) 70%, transparent)", boxShadow: "0 0 50px color-mix(in srgb, var(--accent) 35%, transparent)" }}
    >
      <div className="flex flex-col gap-5 p-5 sm:p-6">
        <div className="flex flex-col items-center gap-1 text-center">
          <span className="flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider" style={{ color: "var(--accent)", backgroundColor: "color-mix(in srgb, var(--accent) 12%, transparent)" }}>
            <QrCode className="h-3.5 w-3.5" aria-hidden="true" /> Pix
          </span>
          <h2 className="mt-1 text-lg font-bold" style={{ color: "var(--text-primary)" }}>{nomes}</h2>
          {pedido && (
            <p style={{ color: "var(--text-primary)" }}>
              <span className="text-3xl font-extrabold tabular-nums">{pix ? reais(pix.valor) : pedido.valor}</span>
              <span className="block text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>{COMO[pedido.periodo]}</span>
            </p>
          )}
        </div>

        {pago ? (
          <div className="flex flex-col items-center gap-3 text-center" role="status">
            <span className="flex h-14 w-14 items-center justify-center rounded-full" style={{ backgroundColor: "color-mix(in srgb, var(--success) 15%, transparent)" }}>
              <Check className="h-7 w-7 text-[var(--success)]" aria-hidden="true" />
            </span>
            <p className="text-base font-bold" style={{ color: "var(--text-primary)" }}>¡Pago recibido!</p>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Tu acceso ya está activo.</p>
            <button type="button" onClick={fechar} className="btn-capa mt-1 w-full rounded-full py-3 text-base font-bold text-white" style={{ backgroundColor: "var(--accent)" }}>Listo</button>
          </div>
        ) : pix ? (
          <div className="flex flex-col items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element -- QR em base64 vindo do Asaas: não passa pelo otimizador */}
            <img src={`data:image/png;base64,${pix.imagem}`} alt="Código QR del Pix" width={208} height={208} className="h-52 w-52 rounded-xl bg-white p-2" />
            <div className="flex w-full flex-col gap-1.5">
              <label htmlFor="pix-copia-e-cola" className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>Pix copia e cola</label>
              <div className="flex gap-2">
                <input id="pix-copia-e-cola" readOnly value={pix.copiaECola} onFocus={(e) => e.currentTarget.select()} className="min-w-0 flex-1 rounded-xl border px-3 py-2.5 font-mono text-xs outline-none" style={campo} />
                <button type="button" onClick={() => void copiar()} className="flex shrink-0 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-white transition-opacity hover:opacity-90" style={{ backgroundColor: "var(--accent)" }}>
                  {copiado ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                  {copiado ? "Copiado" : "Copiar"}
                </button>
              </div>
            </div>
            <p className="flex items-center gap-2 text-sm" style={{ color: "var(--text-secondary)" }} role="status">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--accent)]" aria-hidden="true" />
              Esperando el pago… se activa solo apenas se confirme.
            </p>
            <p className="text-center text-[11px] leading-snug" style={{ color: "var(--text-muted)" }}>
              Abre la app de tu banco, elige Pix y escanea el código o pega el copia e cola. Si cierras esta ventana y pagas después, igual activamos tu acceso.
            </p>
          </div>
        ) : (
          <form onSubmit={gerar} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="cpf-pix" className="text-xs font-semibold" style={{ color: "var(--text-secondary)" }}>CPF de quien paga</label>
              <div className="relative">
                <IdCard className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: "var(--text-muted)" }} aria-hidden="true" />
                <input
                  id="cpf-pix"
                  inputMode="numeric"
                  autoComplete="off"
                  required
                  placeholder="000.000.000-00"
                  value={cpf}
                  onChange={(e) => { setCpf(mascararCpf(e.target.value)); setErro(""); }}
                  className="w-full rounded-xl border py-2.5 pl-9 pr-3 text-sm tabular-nums outline-none focus:border-[var(--accent)]"
                  style={campo}
                />
              </div>
              <p className="text-[11px] leading-snug" style={{ color: "var(--text-muted)" }}>
                Lo pide Asaas, que procesa el Pix. El valor en reales sale de la cotización de hoy y queda fijo en este Pix.
              </p>
            </div>
            {erro && <p role="alert" className="text-xs" style={{ color: "var(--error)" }}>{erro}</p>}
            <div className="flex flex-col gap-2">
              <LoadingButton type="submit" loading={gerando} loadingText="Generando Pix…" className="!rounded-full py-3 text-base font-bold">
                Generar Pix
              </LoadingButton>
              <button type="button" onClick={fechar} disabled={gerando} className="py-1.5 text-sm font-semibold transition-opacity hover:opacity-75 disabled:opacity-50" style={{ color: "var(--text-secondary)" }}>
                Volver
              </button>
            </div>
          </form>
        )}

        {pix && !pago && erro && <p role="alert" className="text-xs" style={{ color: "var(--error)" }}>{erro}</p>}
        <p className="flex items-center justify-center gap-1.5 text-[11px]" style={{ color: "var(--text-muted)" }}>
          <Lock className="h-3 w-3" aria-hidden="true" /> Pago seguro procesado por Asaas
        </p>
      </div>
    </Modal>,
    document.body,
  );
}
