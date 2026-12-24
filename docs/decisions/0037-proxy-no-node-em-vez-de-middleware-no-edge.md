# 0037 — `proxy.ts` (Node.js) no lugar de `middleware.ts` (edge)

**Status:** Aceita (2026-12-23). Medido em produção: o `getUser` do proxy continuou entre 154 e 622 ms, então a mudança de runtime não trouxe ganho. A correção veio no ADR 0038 (o proxy passou a conferir o token localmente). A migração fica, porque resolve o aviso de obsoleto.

## Contexto

Toda página protegida passa por um arquivo que valida a sessão chamando `supabase.auth.getUser()` (ADR 0011 e 0036: é ele que derruba as sessões encerradas). Esse arquivo era `middleware.ts`, que roda no edge, perto do aluno (gru1). O Supabase fica nos EUA (us-east-1). Medido em produção com `PERF_LOG=1` (docs/performance.md, P4): o `getUser` do middleware levou de **166 a 588 ms** por página, contra uns 116 ms do mesmo `getUser` feito dentro da função, que roda em iad1, junto do Supabase. A verificação de sessão era a maior parte dos ~0,94 s do tema; o banco (72 ms) e o resto da página somavam menos.

## Decisão

Migrar para `proxy.ts` (nome novo do middleware no Next 16, que roda no **Node.js** na região da função) com o codemod equivalente: só o nome do arquivo e da função mudam, a lógica de rotas protegidas, falha fechada e aviso de sessão encerrada fica igual.

## Consequências

- A chamada ao Supabase Auth sai do edge e passa a rodar perto do Supabase.
- Resolve o aviso do Next 16.4 sobre `middleware.ts` obsoleto.
- Primeira visita depois de um tempo parado ainda sofre partida a frio da função (já era assim para a página).
- Não há `runtime` configurável no `proxy.ts`; ele é Node.js.
- Continua valendo: o papel ADMIN não é checado aqui (ADR 0011).

## Verificação

Medido em produção com `PERF_LOG=1`: o `proxy: auth.getUser` ficou entre 154 e 622 ms, praticamente igual aos 166 a 588 ms de antes. Sem ganho; resolvido no ADR 0038.
