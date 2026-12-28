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

export type Moneda = "pesos" | "reales";
export const PLAZOS: Plazo[] =["mensual", "semestral", "anual"];

// O plano montado na página inicial, levado ao Planes pelo endereço (passa pelo login ou cadastro, ADR 0051)
export function enlaceAlPago(slugs: string[], plazo: Plazo, moneda: Moneda): string {
  const q = new URLSearchParams({ materias: slugs.join(","), plazo, moneda });
  return `/planes?${q.toString()}`;
}

// Lê o plano do endereço. Só aceita valores conhecidos; as matérias são conferidas contra as do carrinho
export function planDelEnlace(q: { materias?: string; plazo?: string; moneda?: string }): { slugs: string[]; plazo: Plazo; moneda: Moneda } | null {
  const slugs = (q.materias ?? "").split(",").map((s) => s.trim()).filter(Boolean).slice(0, 10);
  const plazo = PLAZOS.find((p) => p === q.plazo);
  if (slugs.length === 0 || !plazo) return null;
  return { slugs, plazo, moneda: q.moneda === "reales" ? "reales" : "pesos" };
}

// WhatsApp da marca com o pedido já escrito; sem ele, o e-mail
export function enlaceDelPedido(mensaje: string): string | null {
  const contato = MARCA.portada.chamadaFinal?.contato;
  if (contato?.whatsapp) return `https://wa.me/${contato.whatsapp}?text=${encodeURIComponent(mensaje)}`;
  return contato?.email ? `mailto:${contato.email}?subject=${encodeURIComponent("Inscripción")}&body=${encodeURIComponent(mensaje)}` : null;
}
