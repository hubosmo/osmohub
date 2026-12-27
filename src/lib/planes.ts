import { MARCA, type Plazo, type PrecosDaPortada } from "@/lib/brand";

export type { Plazo };
export const MESES: Record<Plazo, number> = { mensual: 1, semestral: 6, anual: 12 };

// Quanto se economiza no prazo contra pagar mês a mês, em %
export const descuento = (mensual: number, total: number, plazo: Plazo): number => Math.round((1 - total / (mensual * MESES[plazo])) * 100);

// Preço para a quantidade de matérias escolhida. Nulo: ainda sem preço (três ou mais), combinar pelo contato
export function precioDe(precos: PrecosDaPortada, materias: number, plazo: Plazo): number | null {
  const faixa = materias === 1 ? precos.una : materias === 2 ? precos.dos : precos.todas;
  return materias > 0 && faixa ? faixa[plazo] : null;
}

export const enPesos = (valor: number): string => `$${valor.toLocaleString("es-AR")}`;

// WhatsApp da marca com o pedido já escrito; sem ele, o e-mail
export function enlaceDelPedido(mensaje: string): string | null {
  const contato = MARCA.portada.chamadaFinal?.contato;
  if (contato?.whatsapp) return `https://wa.me/${contato.whatsapp}?text=${encodeURIComponent(mensaje)}`;
  return contato?.email ? `mailto:${contato.email}?subject=${encodeURIComponent("Inscripción")}&body=${encodeURIComponent(mensaje)}` : null;
}
