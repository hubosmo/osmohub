# 0050. Prova gratuita de 30 minutos

Data: 2026-12-27. Status: Aceita (desligada até liberar os alunos atuais). Substitui a «amostra por temas» do ADR 0049.

## Contexto

A ideia era marcar temas de amostra. O dono prefere que o interessado veja a plataforma inteira por pouco tempo e depois receba o convite para se inscrever.

## Decisão

- Quem **nunca teve acesso** (sem linha em `accesos`) vê todo o conteúdo, sem PDF, por **30 minutos de uso**. Admin e quem tem acesso não entram. Quem teve acesso vê só o liberado e não ganha prova.
- O tempo é somado no servidor por um pulso a cada 30 s com a aba à vista; pausa maior que 90 s não conta. A prova vence também em **7 dias**, para o caso de o pulso ser bloqueado no navegador.
- Bloqueio **no servidor**: página do tema, do vídeo, do cuestionario, sessões de cuestionario e a action do PDF. Listas continuam visíveis.
- A sessão de cuestionario tem 15 min de folga: gravar a tentativa recarrega a página e apagaria o resultado.
- Contra contas repetidas: Gmail com pontos ou `+` conta como o mesmo; e-mail temporário não ganha prova; o aparelho (cookie) divide o tempo entre contas; no máximo 10 provas novas por rede em 24 h. Nada disso impede quem insistir; a ideia é não valer o esforço.
- `pruebas` guarda só HMAC de e-mail e IP, e **não é apagada com a conta**. A política de privacidade diz isso quando a prova está ligada.

## Como ligar

1. Todos os alunos atuais em **Admin → Accesos**.
2. Migration `20261227200000_pruebas` nos bancos.
3. Na Vercel: `PRUEBA_GRATIS=1` e publicar de novo.

«Inscribirme» leva a `/planes`: matérias, mensal ou anual e o preço de `MARCA.portada.precos`; o pedido segue pelo WhatsApp da marca até o Mercado Pago entrar (ADR 0029).

Regras em `lib/prueba.ts` (tempos e limites) e `lib/auth/acceso-contenido.ts` (quem vê o quê). Página ou action nova que entregue conteúdo precisa chamar `estadoDeAcesso`.

## Pendências

- Cadeado nos cards das listas.
- Ver no admin quantas provas saíram do mesmo aparelho ou rede.
