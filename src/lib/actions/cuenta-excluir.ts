"use server";

import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isAdminUser } from "@/lib/auth/admin";
import { recusarSenhaAtual } from "@/lib/auth/recusar-senha";
import { excluirDadosDoAluno } from "@/lib/db/excluir-conta";
import { mudarStatus, suscripcionVigente } from "@/lib/db/suscripciones";
import { cancelarAssinatura } from "@/lib/pagos/mercadopago";

const PALABRA = "ELIMINAR";

// O aluno apaga a própria conta, sem volta (ADR 0046). Com senha, exige a atual; só com Google, a palavra ELIMINAR.
// O débito automático é cancelado antes: se o Mercado Pago não confirmar, nada é apagado (a conta não pode sumir
// com a cobrança ainda ativa).
export async function eliminarCuentaAction(confirmacion: string): Promise<{ error: string }> {
  const supabase = await createAuthClient();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) return { error: "Tu sesión terminó. Vuelve a iniciar sesión." };
  if (await isAdminUser(user)) return { error: "Las cuentas de administrador no se eliminan desde aquí." };

  const proveedores = (user.app_metadata?.providers as string[] | undefined) ?? [];
  if (proveedores.length === 0 || proveedores.includes("email")) {
    const recusa = user.email && typeof confirmacion === "string" && confirmacion ? await recusarSenhaAtual(user.email, confirmacion) : "Escribe tu contraseña actual.";
    if (recusa) return { error: recusa };
  } else if (confirmacion !== PALABRA) {
    return { error: `Escribe ${PALABRA} para confirmar.` };
  }

  try {
    const suscripcion = await suscripcionVigente(user.id);
    if (suscripcion) {
      if (suscripcion.preapproval_id) await cancelarAssinatura(suscripcion.preapproval_id);
      await mudarStatus(suscripcion.id, "cancelada");
    }
  } catch (e) {
    console.error("[eliminarCuentaAction] cancelar débito", e instanceof Error ? e.message : e);
    return { error: "No pudimos cancelar tu débito automático, así que no eliminamos la cuenta. Intenta de nuevo en unos minutos." };
  }

  try {
    const admin = createAdminClient();
    const fotos = await admin.storage.from("capas").remove([`avatares/${user.id}.webp`, `avatares/${user.id}.jpg`]);
    if (fotos.error) throw fotos.error;
    await excluirDadosDoAluno(user.id);
    // Por último: se algo acima falhar, o aluno ainda entra e pode repetir
    const { error } = await admin.auth.admin.deleteUser(user.id);
    if (error) throw error;
  } catch (e) {
    console.error("[eliminarCuentaAction]", e instanceof Error ? e.message : e);
    return { error: "No pudimos terminar de eliminar la cuenta. Intenta de nuevo o escríbenos." };
  }

  await supabase.auth.signOut().catch(() => {});
  redirect("/cuenta-eliminada");
}
