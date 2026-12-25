import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { ipDoVisitante } from "@/lib/auth/acesso-auth";
import { devolverTentativa, limparTentativas, reservarTentativa } from "@/lib/db/tentativas-login";

// Limite próprio de senhas erradas (ADR 0044), além do limite por IP do Supabase. Conta por e-mail + IP, para
// ninguém bloquear a conta de um colega só errando a senha dele.
const MAXIMO = 5;
const BLOQUEIO_MIN = 15;

export interface TentativaDeLogin {
  // Preenchido: já passou do limite, nem conferir a senha
  bloqueada: string | null;
  // Preenchido: se a senha estiver errada, esta era a última tentativa
  ultima: string | null;
  acertou: () => Promise<void>;
  devolver: () => Promise<void>;
}

const aviso = (segundos: number) => {
  const min = Math.max(1, Math.ceil(segundos / 60));
  return `Demasiados intentos fallidos. Espera ${min} ${min === 1 ? "minuto" : "minutos"} e intenta de nuevo.`;
};

const nada = async () => {};

// Se o banco falhar, deixa passar (o limite do Supabase continua valendo): melhor que ninguém conseguir entrar
const semFalhar = (acao: () => Promise<void>) => () =>
  acao().catch((e) => console.error("[limite-login]", e instanceof Error ? e.message : e));

export async function iniciarTentativaDeLogin(email: string): Promise<TentativaDeLogin> {
  const ip = ipDoVisitante(await headers()) ?? "sem-ip";
  const chave = createHash("sha256").update(`${email.trim().toLowerCase()}|${ip}`).digest("hex");

  try {
    const { tentativas, segundosRestantes } = await reservarTentativa(chave, MAXIMO, BLOQUEIO_MIN);
    return {
      bloqueada: tentativas > MAXIMO ? aviso(segundosRestantes) : null,
      ultima: tentativas === MAXIMO ? aviso(segundosRestantes) : null,
      acertou: semFalhar(() => limparTentativas(chave)),
      devolver: semFalhar(() => devolverTentativa(chave)),
    };
  } catch (e) {
    console.error("[limite-login]", e instanceof Error ? e.message : e);
    return { bloqueada: null, ultima: null, acertou: nada, devolver: nada };
  }
}
