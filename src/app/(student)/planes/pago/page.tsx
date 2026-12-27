import type { Metadata } from "next";
import Link from "next/link";
import { CircleCheck, Clock, CircleX } from "lucide-react";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth/session";
import { pagoDoAluno } from "@/lib/db/pagos";
import { confirmarPagamentoMercadoPago } from "@/lib/pagos/confirmar";
import { AguardarPago } from "@/components/student/planes/AguardarPago";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";

export const metadata: Metadata = { title: "Tu pago" };

interface Props {
  searchParams: Promise<{ pago?: string; payment_id?: string }>;
}

const ESTADOS = {
  aprobado: { Icone: CircleCheck, cor: "var(--success)", titulo: "¡Pago aprobado!", texto: "Tu acceso ya está activo." },
  pendiente: { Icone: Clock, cor: "var(--warning)", titulo: "Estamos confirmando tu pago", texto: "Puede tardar unos minutos. Esta página se actualiza sola." },
  fallido: { Icone: CircleX, cor: "var(--error)", titulo: "El pago no se completó", texto: "No se hizo ningún cobro. Puedes intentarlo de nuevo." },
};

// Volta do Mercado Pago. Confere o pagamento na API (não confia nos parâmetros da URL) e mostra como ficou
export default async function PagoPage({ searchParams }: Props) {
  const { pago: pagoId, payment_id } = await searchParams;
  const user = await getSessionUser();
  if (!user || !pagoId || !z.string().uuid().safeParse(pagoId).success) return <Estado estado="fallido" />;

  if (payment_id && /^\d+$/.test(payment_id)) await confirmarPagamentoMercadoPago(payment_id).catch((e) => console.error("[planes/pago]", e instanceof Error ? e.message : e));
  const pago = await pagoDoAluno(pagoId, user.id);
  if (!pago) return <Estado estado="fallido" />;
  const estado = pago.status === "aprobado" ? "aprobado" : pago.status === "pendiente" || pago.status === "revisar" ? "pendiente" : "fallido";
  return <Estado estado={estado} />;
}

function Estado({ estado }: { estado: keyof typeof ESTADOS }) {
  const { Icone, cor, titulo, texto } = ESTADOS[estado];
  return (
    <div className="mx-auto max-w-md py-12">
      <div className="entra flex flex-col items-center gap-3 rounded-3xl border px-6 py-10 text-center" style={{ ...VIDRO_FOSCO, borderColor: `color-mix(in srgb, ${cor} 55%, var(--border))` }}>
        <Icone className="h-14 w-14" style={{ color: cor }} aria-hidden="true" />
        <h1 className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>{titulo}</h1>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>{texto}</p>
        <Link href={estado === "fallido" ? "/planes" : "/dashboard"} data-som="clique" className="btn-capa mt-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-bold uppercase tracking-wide text-white no-underline">
          {estado === "fallido" ? "Volver a los planes" : "Ir a estudiar"}
        </Link>
      </div>
      <AguardarPago estado={estado} />
    </div>
  );
}
