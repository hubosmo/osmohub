import { conferirSenha } from "@/lib/auth/conferir-senha";
import { iniciarTentativaDeLogin } from "@/lib/auth/limite-login";

// Devolve o motivo para recusar a senha atual, ou null se está certa. Todo erro conta no limite do login (ADR 0044).
export async function recusarSenhaAtual(email: string, actual: string): Promise<string | null> {
  const tentativa = await iniciarTentativaDeLogin(email);
  if (tentativa.bloqueada) return tentativa.bloqueada;

  const conferida = await conferirSenha(email, actual);
  if (conferida === "errada") return tentativa.ultima ?? "La contraseña actual no es correcta.";
  if (conferida === "indisponivel") {
    await tentativa.devolver();
    return "No pudimos comprobar tu contraseña. Intenta de nuevo en unos minutos.";
  }
  await tentativa.acertou();
  return null;
}
