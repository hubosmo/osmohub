"use client";

import { Dica } from "@/components/ui/Dica";
import { useState } from "react";
import { FileDown } from "lucide-react";
import { toast } from "sonner";
import { obterArvorePdfAction } from "@/lib/actions/pdf";
import type { ArvorePdf } from "@/lib/pdf/tipos";
import { JanelaPdf } from "./JanelaPdf";

// Botão ao lado do título do tema: abre a janela para montar o PDF (este tema, vários, uma matéria ou uma UP).
// A lista de temas só é buscada quando o aluno abre a janela, e a biblioteca do PDF só quando ele pede o arquivo.
export function BotaoPdfTema({ topicoId }: { topicoId: string }) {
  const [aberta, setAberta] = useState(false);
  const [arvore, setArvore] = useState<ArvorePdf | null>(null);

  async function abrir() {
    setAberta(true);
    if (arvore) return;
    const lida = await obterArvorePdfAction();
    if (!lida) {
      setAberta(false);
      toast.error("No pudimos cargar los temas. Inténtalo de nuevo.");
      return;
    }
    setArvore(lida);
  }

  return (
    <>
      <Dica texto="Descargar en PDF" className="inline-flex shrink-0">
        <button
          type="button"
          onClick={abrir}
          aria-label="Descargar en PDF"
          className="mt-1 cursor-pointer transition-colors hover:opacity-80"
          style={{ color: "var(--text-muted)" }}
        >
          <FileDown className="h-5 w-5" aria-hidden="true" />
        </button>
      </Dica>
      {/* `key` reinicia a seleção (só este tema) ao trocar de tema */}
      <JanelaPdf key={topicoId} aberta={aberta} onFechar={() => setAberta(false)} arvore={arvore} topicoAtualId={topicoId} />
    </>
  );
}
