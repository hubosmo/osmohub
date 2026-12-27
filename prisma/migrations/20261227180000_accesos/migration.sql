-- Acessos por disciplina (ADR 0049)

-- CreateTable
CREATE TABLE "accesos" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "curso_id" TEXT NOT NULL,
    "vence_em" TIMESTAMP(3) NOT NULL,
    "origem" TEXT NOT NULL DEFAULT 'manual',
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "accesos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "accesos_email_curso_id_origem_key" ON "accesos"("email", "curso_id", "origem");

-- AddForeignKey
ALTER TABLE "accesos" ADD CONSTRAINT "accesos_curso_id_fkey" FOREIGN KEY ("curso_id") REFERENCES "cursos"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Só o servidor acessa esta tabela: RLS ligado, sem políticas, e sem privilégios para as roles da API pública.
ALTER TABLE "accesos" ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON TABLE "accesos" FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON TABLE "accesos" FROM authenticated;
  END IF;
END $$;
