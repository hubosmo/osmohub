import { headers } from "next/headers";
import { ipDoVisitante, usaChaveSecreta } from "@/lib/auth/acesso-auth";

// CAPTCHA (Cloudflare Turnstile) do cadastro, login e e-mails de conta (ADR 0041).
// Quem confere depende da chave usada com o Supabase: com a chave secreta ele pula o CAPTCHA (trata como
// administrador), então conferimos aqui; com a chave pública, repassamos o token e ele confere.
// O token vale uma vez só, por isso nunca os dois.
export async function conferirCaptcha(token: string): Promise<{ error?: string; captchaToken?: string }> {
  const segredo = process.env.TURNSTILE_SECRET_KEY;
  if (!segredo || !usaChaveSecreta()) return { captchaToken: token || undefined };

  if (!token) return { error: "Completa la verificación de seguridad e intenta de nuevo." };

  const corpo = new URLSearchParams({ secret: segredo, response: token });
  const ip = ipDoVisitante(await headers());
  if (ip) corpo.set("remoteip", ip);

  try {
    const resposta = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: corpo,
      signal: AbortSignal.timeout(8000),
    });
    const resultado = (await resposta.json()) as { success?: boolean; "error-codes"?: string[] };
    if (resultado.success) return {};
    console.warn("[captcha] recusado:", resultado["error-codes"]?.join(", ") ?? resposta.status);
  } catch (e) {
    console.error("[captcha] sem resposta:", e instanceof Error ? e.message : e);
  }
  return { error: "No pudimos verificar que eres una persona. Intenta de nuevo." };
}
