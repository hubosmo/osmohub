"use server";

import { z } from "zod";
import { getUsuarioSincronizado } from "@/lib/auth/session";
import { existeTopicoPublicado, registrarArtigoLido, registrarPosicaoVideo, registrarVideoAssistido } from "@/lib/db/progresso";

const topicoIdSchema = z.string().uuid();
// Até 24 h de vídeo; o cliente manda 0 quando o vídeo termina, para o próximo acesso começar do início
const posicaoSchema = z.number().int().min(0).max(86_400);

// Marca o artigo do tópico como lido para o usuário da sessão. Devolve false (sem lançar) se não houver sessão,
// o id for inválido ou o tópico não existir ou não estiver publicado.
export async function marcarArtigoLido(topicoId: string): Promise<boolean> {
  const parsed = topicoIdSchema.safeParse(topicoId);
  if (!parsed.success) return false;

  const user = await getUsuarioSincronizado();
  if (!user) return false;

  if (!(await existeTopicoPublicado(parsed.data))) return false;

  await registrarArtigoLido(user.id, parsed.data);
  return true;
}

// Marca o vídeo do tópico como assistido para o usuário da sessão (o cliente só chama depois de medir a reprodução).
export async function marcarVideoAssistido(topicoId: string): Promise<boolean> {
  const parsed = topicoIdSchema.safeParse(topicoId);
  if (!parsed.success) return false;

  const user = await getUsuarioSincronizado();
  if (!user) return false;

  if (!(await existeTopicoPublicado(parsed.data))) return false;

  await registrarVideoAssistido(user.id, parsed.data);
  return true;
}

// Guarda o ponto em que o usuário da sessão parou no vídeo do tópico (0 = terminou ou quase no início).
// Devolve false (sem lançar) se não houver sessão ou os dados forem inválidos.
export async function guardarPosicaoVideo(topicoId: string, segundos: number): Promise<boolean> {
  const id = topicoIdSchema.safeParse(topicoId);
  const pos = posicaoSchema.safeParse(Math.floor(segundos));
  if (!id.success || !pos.success) return false;

  const user = await getUsuarioSincronizado();
  if (!user) return false;

  if (!(await existeTopicoPublicado(id.data))) return false;

  await registrarPosicaoVideo(user.id, id.data, pos.data);
  return true;
}
