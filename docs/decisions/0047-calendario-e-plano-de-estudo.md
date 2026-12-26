# 0047. Calendário em «Mi plan» e plano de estudo calculado

Data: 2026-12-25. Status: Aceita.

## Contexto

As datas da faculdade mudam muito. Cadastrá-las pelo admin daria trabalho demais, então cada aluno organiza as suas.

## Decisão

- «Mi plan» tem duas abas. «Calendario» vem primeiro e é a página de entrada (`/plan-de-estudios`), por pesar mais que as pastas; «Mis carpetas» fica em `/plan-de-estudios/carpetas`.
- O aluno cria datas (parcial, final, laboratorio, seminario, práctica, tutoría, otro). Em parcial e final pode escolher as UPs que entram e os dias da semana em que estuda.
- Em parcial e final o aluno escolhe «Solo agendar» ou «Crear plan de estudio».
- Ênfase opcional por área (pelo nome, valendo para todas as UPs): essas vêm primeiro e voltam nos dias de revisão. Sem escolher, vale a ordem do curso.
- O plano **não é gravado**: cada visita reparte os temas pendentes pelos dias que restam. Dia perdido se redistribui e mudar a data basta. Sem lista de atrasados.
- Os últimos dias (20 % do plano, no máximo 3) ficam para revisão.
- «Visto» é a mesma regra de «tema completo» do resto do sistema. Temas sem vídeo, questionário ou artigo ficam fora do plano.
- O que foi concluído hoje continua na lista de hoje, para ela não andar a cada tema. Como não há data de conclusão, «hoje» é: tema completo com progresso ou tentativa de questionário de hoje.
- O painel mostra «Tu calendario» quando há datas nos próximos 14 dias ou um parcial com plano, com o que toca hoje e atalho para «Mi plan».
- Na página: a semana em cima, com o mês inteiro a um toque (celular e computador), e embaixo «Hoy» (sempre) e «Lo que viene» com filtro Semana, Mes ou Todo, agrupado por dia. Tocar num dia com datas mostra o que há nele, com «Agendar más»; dia vazio abre o formulário. O painel também agenda sem sair dele.
- Abas de «Mi plan»: «Calendario» (só datas), «Mis planes» (os planos e as provas sem plano) e «Mis carpetas». O «Hoy» do calendário leva ao plano.
- Sem IA. Máximo de 100 datas por aluno.
- Tabela `eventos_estudio`; a `perfiles_estudio` (ADR 0046), nunca usada, é removida.

## Pendente

Mover um tema de dia à mão, avisos e exportação para outros calendários.
