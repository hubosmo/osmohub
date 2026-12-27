import type { Metadata } from "next";
import Link from "next/link";
import { CircleCheck, Clock, CircleX } from "lucide-react";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth/session";
import { pagoDoAluno } from "@/lib/db/pagos";
import { confirmarPagamentoMercadoPago } from "@/lib/pagos/confirmar";
import { suscripcionDoAluno } from "@/lib/db/suscripciones";
import { sincronizarSuscripcion } from "@/lib/pagos/suscripcion";
import { AguardarPago } from "@/components/student/planes/AguardarPago";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";

export const metadata: Metadata = { title: "Tu pago" };

interface Props {
  searchParams: Promise<{ pago?: string; payment_id?: string; suscripcion?: string }>;
}

const ESTADOS = {
  aprobado: { Icone: CircleCheck, cor: "var(--success)", titulo: "¡Pago aprobado!", texto: "Tu acceso ya está activo." },
  pendiente: { Icone: Clock, cor: "var(--warning)", titulo: "Estamos confirmando tu pago", texto: "Puede tardar unos minutos. Esta página se actualiza sola." },
  fallido: { Icone: CircleX, cor: "var(--error)", titulo: "El pago no se completó", texto: "No se hizo ningún cobro. Puedes intentarlo de nuevo." },
};

const DA_SUSCRIPCION = {
  aprobado: { titulo: "¡Suscripción activa!", texto: "Tu acceso ya está activo. El próximo cobro es automático, dentro de un mes." },
  pendiente: { titulo: "Estamos confirmando tu suscripción", texto: "Mercado Pago está procesando el primer cobro. Esta página se actualiza sola." },
  fallido: { titulo: "La suscripción no se completó", texto: "No se hizo ningún cobro. Revisa que el correo sea el de tu cuenta de Mercado Pago e intenta de nuevo." },
};

const UUID = z.string().uuid();

// Volta do Mercado Pago. Confere o pagamento na API (não confia nos parâmetros da URL) e mostra como ficou
export default async function PagoPage({ searchParams }: Props) {
  const { pago: pagoId, payment_id, suscripcion } = await searchParams;
  // O Mercado Pago acrescenta «?preapproval_id=…» a um endereço que já tem «?»: o que vem depois do segundo «?» sai
  const suscripcionId = suscripcion?.split("?")[0];
  const user = await getSessionUser();

  // Débito automático: sincroniza com o Mercado Pago (a assinatura e as cobranças) e mostra como ficou
  if (user && suscripcionId && UUID.safeParse(suscripcionId).success) {
    const antes = await suscripcionDoAluno(suscripcionId, user.id);
    if (antes?.preapproval_id) await sincronizarSuscripcion(antes.preapproval_id).catch((e) => console.error("[planes/pago]", e instanceof Error ? e.message : e));
    const s = antes && (await suscripcionDoAluno(suscripcionId, user.id));
    const estado = !s || s.status === "cancelada" ? "fallido" : s.cobrado ? "aprobado" : "pendiente";
    return <Estado estado={estado} textos={DA_SUSCRIPCION[estado]} />;
  }

  if (!user || !pagoId || !UUID.safeParse(pagoId).success) return <Estado estado="fallido" />;

  if (payment_id && /^\d+$/.test(payment_id)) await confirmarPagamentoMercadoPago(payment_id).catch((e) => console.error("[planes/pago]", e instanceof Error ? e.message : e));
  const pago = await pagoDoAluno(pagoId, user.id);
  if (!pago) return <Estado estado="fallido" />;
  const estado = pago.status === "aprobado" ? "aprobado" : pago.status === "pendiente" || pago.status === "revisar" ? "pendiente" : "fallido";
  return <Estado estado={estado} />;
}

function Estado({ estado, textos }: { estado: keyof typeof ESTADOS; textos?: { titulo: string; texto: string } }) {
  const { Icone, cor } = ESTADOS[estado];
  const { titulo, texto } = textos ?? ESTADOS[estado];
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
