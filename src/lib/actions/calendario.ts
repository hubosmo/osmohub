"use server";

import { revalidatePath } from "next/cache";
import { getUsuarioSincronizado } from "@/lib/auth/session";
import { apagarEvento, gravarEvento } from "@/lib/db/calendario";
import { normalizarEvento, type DadosEvento } from "@/lib/calendario";

// Datas do calendário de «Mi plan», sempre do usuário da sessão (ADR 0047)
const SEM_SESSAO = "Tu sesión terminó. Vuelve a iniciar sesión.";

export async function guardarEventoAction(dados: DadosEvento, id: string | null): Promise<{ error?: string }> {
  const user = await getUsuarioSincronizado();
  if (!user) return { error: SEM_SESSAO };
  const limpo = normalizarEvento(dados);
  if ("erro" in limpo) return { error: limpo.erro };
  try {
    if (!(await gravarEvento(user.id, limpo.dados, typeof id === "string" ? id : null))) return { error: "No pudimos guardar esta fecha." };
  } catch (e) {
    console.error("[guardarEventoAction]", e instanceof Error ? e.message : e);
    return { error: "No pudimos guardar. Intenta de nuevo." };
  }
  revalidatePath("/plan-de-estudios/calendario");
  return {};
}

export async function eliminarEventoAction(id: string): Promise<{ error?: string }> {
  const user = await getUsuarioSincronizado();
  if (!user) return { error: SEM_SESSAO };
  try {
    await apagarEvento(user.id, String(id));
  } catch (e) {
    console.error("[eliminarEventoAction]", e instanceof Error ? e.message : e);
    return { error: "No pudimos eliminar. Intenta de nuevo." };
  }
  revalidatePath("/plan-de-estudios/calendario");
  return {};
}
