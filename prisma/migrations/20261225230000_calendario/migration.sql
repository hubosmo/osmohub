-- Calendário de «Mi plan» (ADR 0047). `perfiles_estudio` nunca foi usada (vazia nos dois bancos) e sai.

-- DropTable
DROP TABLE "perfiles_estudio";

-- CreateTable
CREATE TABLE "eventos_estudio" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "fecha" TEXT NOT NULL,
    "hora" TEXT,
    "up_ids" TEXT[],
    "dias_semana" INTEGER[],
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "eventos_estudio_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "eventos_estudio_usuario_id_fecha_idx" ON "eventos_estudio"("usuario_id", "fecha");

-- AddForeignKey
ALTER TABLE "eventos_estudio" ADD CONSTRAINT "eventos_estudio_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Só o servidor acessa esta tabela: RLS ligado, sem políticas, e sem privilégios para as roles da API pública.
ALTER TABLE "eventos_estudio" ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON TABLE "eventos_estudio" FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON TABLE "eventos_estudio" FROM authenticated;
  END IF;
END $$;
