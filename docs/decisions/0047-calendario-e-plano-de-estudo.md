# 0047. Calendário em «Mi plan» e plano de estudo calculado

Data: 2026-12-25. Status: Aceita.

## Contexto

As datas da faculdade mudam muito. Cadastrá-las pelo admin daria trabalho demais, então cada aluno organiza as suas.

## Decisão

- «Mi plan» ganha duas abas: «Mis carpetas» (como antes) e «Calendario» (`/plan-de-estudios/calendario`).
- O aluno cria datas (parcial, final, laboratorio, seminario, práctica, tutoría, otro). Em parcial e final pode escolher as UPs que entram e os dias da semana em que estuda.
- O plano **não é gravado**: cada visita reparte os temas pendentes pelos dias que restam. Dia perdido se redistribui e mudar a data basta. Sem lista de atrasados.
- Os últimos dias (20 % do plano, no máximo 3) ficam para revisão.
- «Visto» é a mesma regra de «tema completo» do resto do sistema. Temas sem vídeo, questionário ou artigo ficam fora do plano.
- O que foi concluído hoje continua na lista de hoje, para ela não andar a cada tema. Como não há data de conclusão, «hoje» é: tema completo com progresso ou tentativa de questionário de hoje.
- Sem IA. Máximo de 100 datas por aluno.
- Tabela `eventos_estudio`; a `perfiles_estudio` (ADR 0046), nunca usada, é removida.

## Pendente

Card «Hoy te toca» no painel inicial, mover um tema de dia à mão, avisos e exportação para outros calendários.
