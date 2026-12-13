-- AlterTable
ALTER TABLE "cursos" ADD COLUMN     "exibicao_disciplinas" TEXT NOT NULL DEFAULT 'lista';

-- AlterTable
ALTER TABLE "disciplinas" ADD COLUMN     "capa_vertical_url" TEXT,
ADD COLUMN     "capa_vertical_url_light" TEXT;
