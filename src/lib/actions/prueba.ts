"use server";

import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { COOKIE_APARELHO, bloqueioLigado, quemProva } from "@/lib/auth/acceso-contenido";
import { getSessionUser } from "@/lib/auth/session";
import { contarPulso, segundosDePrueba } from "@/lib/db/prueba";

// Chamada a cada 30 s enquanto o aluno em prova está com a plataforma aberta. Devolve os segundos que restam.
export async function pulsoDePrueba(): Promise<number | null> {
  if (!bloqueioLigado()) return null;
  const user = await getSessionUser();
  if (!user?.email) return null;

  const jar = await cookies();
  let aparelho = jar.get(COOKIE_APARELHO)?.value;
  if (!aparelho) {
    aparelho = randomUUID();
    jar.set(COOKIE_APARELHO, aparelho, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
  }

  const quem = await quemProva(user.id, user.email, aparelho);
  if (!quem) return null;
  await contarPulso(quem);
  return Math.max(await segundosDePrueba(quem), 0);
}
