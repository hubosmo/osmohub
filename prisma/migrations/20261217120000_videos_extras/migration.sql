-- Vídeos complementares do tema (clase animada, refuerzo), ao lado do vídeo principal.

-- CreateTable
CREATE TABLE "videos_extras" (
    "id" TEXT NOT NULL,
    "topico_id" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descricao" TEXT,
    "legenda" TEXT,
    "youtube_url" TEXT,
    "duracao_seg" INTEGER,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizado_em" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "videos_extras_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "videos_extras_topico_id_tipo_key" ON "videos_extras"("topico_id", "tipo");

-- AddForeignKey
ALTER TABLE "videos_extras" ADD CONSTRAINT "videos_extras_topico_id_fkey" FOREIGN KEY ("topico_id") REFERENCES "topicos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Só o servidor acessa esta tabela: RLS ligado, sem políticas, e sem privilégios para as roles da API pública.
ALTER TABLE "videos_extras" ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON TABLE "videos_extras" FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON TABLE "videos_extras" FROM authenticated;
  END IF;
END $$;
