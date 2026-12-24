// Medição de tempo por etapa, só para diagnosticar lentidão em produção (docs/performance.md, P4).
// Desligada por padrão: sem `PERF_LOG=1` o `medir` apenas executa a tarefa, sem custo.
// Lê `process.env` direto (e não `lib/env.ts`) porque o middleware roda no edge, onde o `env.ts` não pode ser carregado.
// As linhas `[perf] ...` aparecem nos logs da Vercel, agrupadas pela requisição.

export const PERF_LOG = process.env.PERF_LOG === "1";

export async function medir<T>(rotulo: string, tarefa: () => PromiseLike<T> | T): Promise<T> {
  if (!PERF_LOG) return tarefa();
  const inicio = performance.now();
  try {
    return await tarefa();
  } finally {
    console.log(`[perf] ${rotulo}: ${Math.round(performance.now() - inicio)} ms`);
  }
}

// Cronômetro do total de uma página: `const fim = iniciarRelogio(); ...; fim("rótulo");`
export function iniciarRelogio(): (rotulo: string) => void {
  if (!PERF_LOG) return () => {};
  const inicio = performance.now();
  return (rotulo) => console.log(`[perf] ${rotulo}: ${Math.round(performance.now() - inicio)} ms`);
}
