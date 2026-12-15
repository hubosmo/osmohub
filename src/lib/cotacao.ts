import { z } from "zod";

const RESPOSTA = z.object({ venta: z.number().positive() });

// Pesos argentinos por 1 real, do DolarApi (serviço público, sem chave; nada nosso vai na chamada). Guardada por
// 6 horas; se a consulta falhar o Next segue com a última guardada, e sem nenhuma volta null (a página esconde o Pix)
export async function getCotacaoDoReal(): Promise<number | null> {
  try {
    const resposta = await fetch("https://dolarapi.com/v1/cotizaciones/brl", { next: { revalidate: 60 * 60 * 6 }, signal: AbortSignal.timeout(3000) });
    if (!resposta.ok) return null;
    return RESPOSTA.parse(await resposta.json()).venta;
  } catch {
    return null;
  }
}
