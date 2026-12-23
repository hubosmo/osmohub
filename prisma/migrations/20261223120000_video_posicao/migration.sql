-- Ponto em que o aluno parou no vídeo principal do tema (segundos), para retomar de onde parou.
-- Coluna opcional: null = começa do início. A tabela já tem RLS ligado e sem privilégios para as roles da API pública.

-- AlterTable
ALTER TABLE "progresso_topicos" ADD COLUMN "video_posicao_seg" INTEGER;
