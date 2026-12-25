-- Senhas erradas no login, por e-mail + IP (só o hash), para bloquear por um tempo quem insiste (ADR 0044).

-- CreateTable
CREATE TABLE "tentativas_login" (
    "chave" TEXT NOT NULL,
    "tentativas" INTEGER NOT NULL,
    "expira_em" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tentativas_login_pkey" PRIMARY KEY ("chave")
);

-- Só o servidor acessa esta tabela: RLS ligado, sem políticas, e sem privilégios para as roles da API pública.
ALTER TABLE "tentativas_login" ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON TABLE "tentativas_login" FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON TABLE "tentativas_login" FROM authenticated;
  END IF;
END $$;
