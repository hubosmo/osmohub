-- Dados de estudo do aluno em «Mi cuenta»: ano de ingresso, meta semanal e datas de parciais (ADR 0046).

-- CreateTable
CREATE TABLE "perfiles_estudio" (
    "usuario_id" TEXT NOT NULL,
    "anio_ingreso" INTEGER,
    "meta_semanal" INTEGER,
    "parciales" JSONB NOT NULL DEFAULT '[]',
    "atualizado_em" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "perfiles_estudio_pkey" PRIMARY KEY ("usuario_id")
);

-- AddForeignKey
ALTER TABLE "perfiles_estudio" ADD CONSTRAINT "perfiles_estudio_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Só o servidor acessa esta tabela: RLS ligado, sem políticas, e sem privilégios para as roles da API pública.
ALTER TABLE "perfiles_estudio" ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON TABLE "perfiles_estudio" FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON TABLE "perfiles_estudio" FROM authenticated;
  END IF;
END $$;
