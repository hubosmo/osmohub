import { prisma } from "@/lib/db/prisma";

export interface Contagem {
  tentativas: number;
  segundosRestantes: number;
}

// Conta a tentativa ANTES de conferir a senha, num comando só: pedidos simultâneos não passam juntos do limite.
// A janela começa na primeira tentativa; na de número `maximo` ela recomeça, e é o tempo de bloqueio (ADR 0044).
export async function reservarTentativa(chave: string, maximo: number, minutos: number): Promise<Contagem> {
  const linhas = await prisma.$queryRaw<Contagem[]>`
    INSERT INTO tentativas_login AS t (chave, tentativas, expira_em)
    VALUES (${chave}, 1, (now() AT TIME ZONE 'utc') + make_interval(mins => ${minutos}::int))
    ON CONFLICT (chave) DO UPDATE SET
      tentativas = CASE WHEN t.expira_em <= (now() AT TIME ZONE 'utc') THEN 1 ELSE t.tentativas + 1 END,
      expira_em = CASE
        WHEN t.expira_em <= (now() AT TIME ZONE 'utc') OR t.tentativas + 1 = ${maximo}::int THEN EXCLUDED.expira_em
        ELSE t.expira_em
      END
    RETURNING tentativas, CEIL(EXTRACT(EPOCH FROM (expira_em - (now() AT TIME ZONE 'utc'))))::int AS "segundosRestantes"`;
  return linhas[0];
}

// A tentativa não chegou a testar a senha (servidor fora, limite do Supabase): não conta
export async function devolverTentativa(chave: string): Promise<void> {
  await prisma.$executeRaw`UPDATE tentativas_login SET tentativas = GREATEST(tentativas - 1, 0) WHERE chave = ${chave}`;
}

// Senha certa: zera a contagem e aproveita para apagar o que venceu há mais de um dia
export async function limparTentativas(chave: string): Promise<void> {
  await prisma.$executeRaw`DELETE FROM tentativas_login WHERE chave = ${chave} OR expira_em < (now() AT TIME ZONE 'utc') - interval '1 day'`;
}
