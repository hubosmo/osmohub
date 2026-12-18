"use client";

import { useState } from "react";
import { FileDown, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { obterDadosPdfTemaAction } from "@/lib/actions/pdf";

// Baixa o tema em PDF (portada, objetivo, artigo e tablas). O PDF é montado aqui no navegador: a biblioteca (pesada)
// e as fontes só são baixadas quando o aluno clica.
export function BotaoPdfTema({ topicoId, slug }: { topicoId: string; slug: string }) {
  const [gerando, setGerando] = useState(false);

  async function baixar() {
    if (gerando) return;
    setGerando(true);
    try {
      const dados = await obterDadosPdfTemaAction(topicoId);
      if (!dados) throw new Error("sin datos");
      const [{ pdf }, { registrarFontes }, { prepararFundo }, { DocumentoTema }, { MARCA }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("@/lib/pdf/estilo"),
        import("@/lib/pdf/imagem"),
        import("@/components/pdf/DocumentoTema"),
        import("@/lib/brand"),
      ]);
      registrarFontes();
      // Fundo suave: o da área ou do curso (tema claro) e, na falta deles, o da marca
      const marca = MARCA.dashboard.fundoClaro;
      const fundo = await prepararFundo([...dados.fundosClaros, ...(marca ? [marca] : [])], 0.15);
      const data = new Date().toLocaleDateString("es-AR", { day: "numeric", month: "long", year: "numeric" });
      const blob = await pdf(<DocumentoTema dados={dados} fundo={fundo} data={data} />).toBlob();

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${slug}.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch {
      toast.error("No pudimos generar el PDF. Inténtalo de nuevo.");
    } finally {
      setGerando(false);
    }
  }

  return (
    <button
      type="button"
      onClick={baixar}
      disabled={gerando}
      aria-busy={gerando}
      aria-label="Descargar este tema en PDF"
      title="Descargar en PDF"
      className="shrink-0 mt-1 cursor-pointer transition-colors hover:opacity-80 disabled:cursor-wait"
      style={{ color: "var(--text-muted)" }}
    >
      {gerando ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <FileDown className="h-5 w-5" aria-hidden="true" />}
    </button>
  );
}
