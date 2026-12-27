import { createAdminClient } from "@/lib/supabase/admin";
import { env } from "@/lib/env";
import { MARCA } from "@/lib/brand";
// Gerado por supabase/emails/gerar.py; só a Oxígeno envia (`recursos.remetenteEmail`)
import plantilla from "./acceso-liberado.oxigeno.json";

export type AccesoLiberado = { email: string; nome: string | null; cursos: string[]; vence: string };

const escapar = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// «¡Tu acceso está listo!» para quem já tem conta, com link para criar uma senha nova (ADR 0049).
// Devolve false sem lançar (sem chave, sem endereço do site, recusa do provedor): quem chama tem um plano B.
export async function enviarAccesoLiberado({ email, nome, cursos, vence }: AccesoLiberado): Promise<boolean> {
  const de = MARCA.recursos.remetenteEmail;
  if (!de || !env.RESEND_API_KEY || !env.NEXT_PUBLIC_APP_URL) return false;
  try {
    const { data, error } = await createAdminClient().auth.admin.generateLink({ type: "recovery", email });
    if (error) throw error;
    const site = env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
    const enlace = `${site}/auth/confirm?token_hash=${data.properties.hashed_token}&type=recovery`;
    const materias = cursos.map((c) => `<strong>${escapar(c)}</strong>`).join(" y ");
    const texto = `${nome ? `Hola, ${escapar(nome)}. ` : ""}Ya tienes acceso a ${materias} hasta el <strong>${escapar(vence)}</strong>. Crea tu contraseña para entrar.`;
    const resposta = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: de, to: [email], subject: plantilla.assunto, html: plantilla.html.replaceAll("__ENLACE__", enlace.replaceAll("&", "&amp;")).replaceAll("__GOOGLE__", `${site}/login?con=google`).replace("__TEXTO__", () => texto) }),
      signal: AbortSignal.timeout(10_000),
    });
    if (resposta.ok) return true;
    console.error("[enviarAccesoLiberado] Resend", resposta.status, (await resposta.text()).slice(0, 300));
  } catch (e) {
    console.error("[enviarAccesoLiberado]", e instanceof Error ? e.message : e);
  }
  return false;
}
