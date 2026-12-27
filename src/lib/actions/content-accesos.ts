"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/admin";
import { convidarAluno, enviarNovaSenha, type ResultadoConvite } from "@/lib/auth/convidar";
import { cambiarVencimientoDb, darAccesoManual, destinatarioDoAcceso, nombresDeCursos, quitarAccesoDb, temAlgumAcceso } from "@/lib/db/accesos";
import { calcularVencimento, formatarVencimento } from "@/lib/accesos";
import { enviarAccesoLiberado } from "@/lib/email/acceso-liberado";

export type RespuestaAcceso = { ok: boolean; mensaje: string };

const altaSchema = z.object({
  nome: z.string().trim().max(60, "El nombre es demasiado largo.").optional(),
  email: z.string().trim().toLowerCase().email("Escribe un correo válido.").max(200),
  cursoIds: z.array(z.string().uuid()).min(1, "Elige al menos una opción.").max(20),
  plazo: z.enum(["1", "6", "12", "fecha"]),
  fecha: z.string().max(10).optional(),
});

const MENSAJE_INVITACION: Record<ResultadoConvite, string> = {
  enviado: "Le enviamos un correo para activar su cuenta.",
  "ja-tem-conta": "Ya tiene cuenta: el acceso queda activo y no se envía ningún correo.",
  falhou: "No se pudo enviar la invitación. Usa «Reenviar invitación» más tarde.",
};

export async function darAcceso(entrada: z.input<typeof altaSchema>): Promise<RespuestaAcceso> {
  await requireAdmin();
  const dados = altaSchema.safeParse(entrada);
  if (!dados.success) return { ok: false, mensaje: dados.error.issues[0].message };

  const { email, cursoIds, plazo, fecha } = dados.data;
  const nome = dados.data.nome || null;
  const venceEm = calcularVencimento(plazo, fecha);
  if (!venceEm) return { ok: false, mensaje: "Elige una fecha de vencimiento a partir de hoy." };

  // Antes de gravar: quem não tinha acesso nenhum (novo ou excluído) sempre recebe um e-mail; renovação não
  const jaTinha = await temAlgumAcceso(email);
  await darAccesoManual(email, nome, cursoIds, venceEm);
  const convite = await convidarAluno(email, nome);
  revalidatePath("/admin/accesos");
  if (convite === "ja-tem-conta" && !jaTinha) {
    // O e-mail próprio; se não sair, o de senha do Supabase
    const enviado =
      (await enviarAccesoLiberado({ email, nome, cursos: await nombresDeCursos(cursoIds), vence: formatarVencimento(venceEm) })) ||
      (await enviarNovaSenha(email));
    return {
      ok: enviado,
      mensaje: enviado
        ? "Acceso guardado. Ya tiene cuenta: le enviamos un correo con su acceso."
        : "Acceso guardado. No se pudo enviar el correo; puede usar «¿Olvidaste tu contraseña?».",
    };
  }
  return { ok: convite !== "falhou", mensaje: `Acceso guardado. ${MENSAJE_INVITACION[convite]}` };
}

export async function cambiarVencimiento(id: string, fecha: string): Promise<RespuestaAcceso> {
  await requireAdmin();
  const venceEm = calcularVencimento("fecha", fecha);
  if (!z.string().uuid().safeParse(id).success || !venceEm) return { ok: false, mensaje: "Elige una fecha a partir de hoy." };
  await cambiarVencimientoDb(id, venceEm);
  revalidatePath("/admin/accesos");
  return { ok: true, mensaje: "Vencimiento actualizado." };
}

export async function quitarAcceso(id: string): Promise<void> {
  await requireAdmin();
  if (!z.string().uuid().safeParse(id).success) throw new Error("Id inválido");
  await quitarAccesoDb(id);
  revalidatePath("/admin/accesos");
}

export async function reenviarInvitacion(id: string): Promise<RespuestaAcceso> {
  await requireAdmin();
  const aluno = z.string().uuid().safeParse(id).success ? await destinatarioDoAcceso(id) : null;
  if (!aluno) return { ok: false, mensaje: "Ese acceso ya no existe." };
  const convite = await convidarAluno(aluno.email, aluno.nome);
  return { ok: convite !== "falhou", mensaje: MENSAJE_INVITACION[convite] };
}
