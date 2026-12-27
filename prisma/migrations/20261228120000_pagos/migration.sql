-- CreateTable
CREATE TABLE "pagos" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "provedor" TEXT NOT NULL,
    "referencia" TEXT,
    "pagamento_id" TEXT,
    "cursos" TEXT[],
    "plazo" TEXT NOT NULL,
    "moeda" TEXT NOT NULL,
    "valor" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pendiente',
    "aplicado_em" TIMESTAMP(3),
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pagos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "pagos_usuario_id_idx" ON "pagos"("usuario_id");


ALTER TABLE "pagos" ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON TABLE "pagos" FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON TABLE "pagos" FROM authenticated;
  END IF;
END $$;
