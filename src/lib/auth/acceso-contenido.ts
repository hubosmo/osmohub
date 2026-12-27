// O que o aluno da sessão pode ver (ADR 0049 e 0050). Toda página ou action que entrega conteúdo pergunta aqui.
import { createHmac } from "node:crypto";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { ipDoVisitante } from "@/lib/auth/acesso-auth";
import { isAdminUser } from "@/lib/auth/admin";
import { getSessionUser } from "@/lib/auth/session";
import { accesosDoCorreo, segundosDePrueba, type QuemProva } from "@/lib/db/prueba";
import { MARCA } from "@/lib/brand";
import { env } from "@/lib/env";
import { correoCanonico, esCorreoDesechable } from "@/lib/prueba";

export const COOKIE_APARELHO = "prueba_dispositivo";

export type EstadoDeAcesso =
  | { modo: "libre" }
  | { modo: "prueba"; restante: number }
  | { modo: "bloqueado"; motivo: "prueba" | "acceso" };

const LIBRE: EstadoDeAcesso = { modo: "libre" };

// Desligado sem `PRUEBA_GRATIS=1`: enquanto os alunos atuais não estiverem em Accesos, ninguém é bloqueado
export const bloqueioLigado = (): boolean => !!MARCA.recursos.controleDeAcesso && env.PRUEBA_GRATIS === "1";

const resumir = (texto: string, chave: string) => createHmac("sha256", chave).update(`prueba.${texto}`).digest("base64url");

export async function quemProva(userId: string, email: string, aparelho?: string): Promise<QuemProva | null> {
  const segredo = env.SUPABASE_SERVICE_ROLE_KEY;
  if (!segredo) return null;
  const ip = ipDoVisitante(await headers());
  return {
    chave: resumir(correoCanonico(email), segredo),
    usuarioId: userId,
    aparelho: aparelho ?? (await cookies()).get(COOKIE_APARELHO)?.value ?? null,
    red: ip ? resumir(ip, segredo) : null,
    desechable: esCorreoDesechable(email),
  };
}

// Lido uma vez por requisição
const situacao = cache(async (): Promise<{ accesos: { curso: string; venceEm: Date }[]; restante: number } | null> => {
  if (!bloqueioLigado()) return null;
  const user = await getSessionUser();
  if (!user?.email || (await isAdminUser(user))) return null;
  const accesos = await accesosDoCorreo(user.email);
  // Quem já teve algum acesso não entra na prova: vê o que foi liberado
  if (accesos.length > 0) return { accesos, restante: 0 };
  const quem = await quemProva(user.id, user.email);
  return quem ? { accesos, restante: await segundosDePrueba(quem) } : null;
});

// Sem `cursos`, responde pela plataforma em geral (contador da prova). `folgaSeg`: ver a sessão de cuestionario
export async function estadoDeAcesso(cursos: string[] = [], folgaSeg = 0): Promise<EstadoDeAcesso> {
  const s = await situacao();
  if (!s) return LIBRE;
  if (s.accesos.length > 0) {
    const agora = new Date();
    const falta = cursos.some((c) => !s.accesos.some((a) => a.curso === c && a.venceEm > agora));
    return falta ? { modo: "bloqueado", motivo: "acceso" } : LIBRE;
  }
  return s.restante + folgaSeg > 0 ? { modo: "prueba", restante: Math.max(s.restante, 0) } : { modo: "bloqueado", motivo: "prueba" };
}
