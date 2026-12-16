-- Glossário compartilhado dos artigos: um termo, uma definição, reaproveitada em vários textos (ADR 0030).

-- CreateTable
CREATE TABLE "glossario_termos" (
    "id" TEXT NOT NULL,
    "termo" TEXT NOT NULL,
    "definicao" TEXT NOT NULL,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "glossario_termos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "glossario_termos_termo_key" ON "glossario_termos"("termo");

-- Só o servidor acessa esta tabela: RLS ligado, sem políticas, e sem privilégios para as roles da API pública.
ALTER TABLE "glossario_termos" ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON TABLE "glossario_termos" FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON TABLE "glossario_termos" FROM authenticated;
  END IF;
END $$;
