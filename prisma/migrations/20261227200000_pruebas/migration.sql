-- CreateTable
CREATE TABLE "pruebas" (
    "chave" TEXT NOT NULL,
    "usuario_id" TEXT,
    "aparelho" TEXT,
    "red" TEXT,
    "segundos_usados" INTEGER NOT NULL DEFAULT 0,
    "ultimo_pulso" TIMESTAMP(3),
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pruebas_pkey" PRIMARY KEY ("chave")
);

-- CreateIndex
CREATE INDEX "pruebas_usuario_id_idx" ON "pruebas"("usuario_id");

-- CreateIndex
CREATE INDEX "pruebas_aparelho_idx" ON "pruebas"("aparelho");

-- CreateIndex
CREATE INDEX "pruebas_red_criado_em_idx" ON "pruebas"("red", "criado_em");


ALTER TABLE "pruebas" ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON TABLE "pruebas" FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON TABLE "pruebas" FROM authenticated;
  END IF;
END $$;
