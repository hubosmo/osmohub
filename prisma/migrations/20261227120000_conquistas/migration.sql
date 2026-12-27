-- Conquistas do aluno (ADR 0048)

-- CreateTable
CREATE TABLE "conquistas_alumno" (
    "usuario_id" TEXT NOT NULL,
    "chave" TEXT NOT NULL,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "vista_em" TIMESTAMP(3),

    CONSTRAINT "conquistas_alumno_pkey" PRIMARY KEY ("usuario_id","chave")
);

-- AddForeignKey
ALTER TABLE "conquistas_alumno" ADD CONSTRAINT "conquistas_alumno_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Só o servidor acessa esta tabela: RLS ligado, sem políticas, e sem privilégios para as roles da API pública.
ALTER TABLE "conquistas_alumno" ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON TABLE "conquistas_alumno" FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON TABLE "conquistas_alumno" FROM authenticated;
  END IF;
END $$;
