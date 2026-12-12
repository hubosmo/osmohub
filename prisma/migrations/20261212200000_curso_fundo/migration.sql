-- AlterTable
ALTER TABLE "cursos" ADD COLUMN     "fundo_desfoque" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "fundo_mobile_url" TEXT,
ADD COLUMN     "fundo_mobile_url_light" TEXT,
ADD COLUMN     "fundo_url" TEXT,
ADD COLUMN     "fundo_url_light" TEXT;
