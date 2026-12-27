// Prova gratuita (ADR 0050): quem ainda não tem acesso usa a plataforma inteira, sem PDF, por um tempo de USO.
// Regras puras, usadas no servidor e no navegador.

export const MINUTOS_DE_PRUEBA = 30;
export const SEGUNDOS_DE_PRUEBA = MINUTOS_DE_PRUEBA * 60;
// Mesmo sem gastar os minutos, a prova vence: garante um fim se a contagem for travada no navegador
export const DIAS_DE_PRUEBA = 7;
// Provas novas por rede em 24 h. Folgado de propósito: alunos dividem o Wi-Fi da faculdade
export const PRUEBAS_POR_RED = 10;
export const INTERVALO_DO_PULSO_SEG = 30;
// Silêncio maior que isto não conta como tempo de uso (o aluno saiu)
export const PAUSA_MAXIMA_SEG = 90;
export const AVISO_FINAL_SEG = 5 * 60;
// Para quem já estava respondendo quando a prova acabou
export const FOLGA_DO_CUESTIONARIO_SEG = 15 * 60;

// `jo.ao+2@gmail.com` e `joao@gmail.com` são a mesma caixa: contam como a mesma pessoa
export function correoCanonico(email: string): string {
  const [local = "", dominio = ""] = email.trim().toLowerCase().split("@");
  const base = local.split("+")[0];
  if (dominio === "gmail.com" || dominio === "googlemail.com") return `${base.replaceAll(".", "")}@gmail.com`;
  return `${base}@${dominio}`;
}

const DESECHABLES = new Set([
  "10minutemail.com", "20minutemail.com", "dispostable.com", "dropmail.me", "emailondeck.com", "fakeinbox.com",
  "getairmail.com", "getnada.com", "grr.la", "guerrillamail.com", "guerrillamail.net", "maildrop.cc", "mailinator.com",
  "mailnesia.com", "mail.tm", "mintemail.com", "mohmal.com", "moakt.com", "sharklasers.com", "spam4.me",
  "temp-mail.org", "temp-mail.io", "tempail.com", "tempmail.com", "tempmail.dev", "tempmailo.com", "throwawaymail.com",
  "trashmail.com", "yopmail.com", "yopmail.fr", "1secmail.com", "33mail.com",
]);

export const esCorreoDesechable = (email: string): boolean => DESECHABLES.has(email.trim().toLowerCase().split("@")[1] ?? "");
