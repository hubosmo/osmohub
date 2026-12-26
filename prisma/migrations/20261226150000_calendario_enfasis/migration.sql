-- Áreas que o aluno quer priorizar no plano de estudo (ADR 0047). Vazio: o sistema segue a ordem do curso.

-- AlterTable
ALTER TABLE "eventos_estudio" ADD COLUMN "enfasis" TEXT[] DEFAULT ARRAY[]::TEXT[];
