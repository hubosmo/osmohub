import type { ReactNode } from "react";
import Link from "next/link";
import { CloudOff, Home, SearchX } from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { CLASSE_ACAO_VAZIO, EstadoVazio } from "@/components/student/EstadoVazio";

export const CLASSE_ACAO_PRINCIPAL = `${CLASSE_ACAO_VAZIO} bg-[var(--accent)] !text-white hover:brightness-110`;

const TIPOS = {
  "no-encontrada": { selo: ["página", "perdida"] as [string, string], icone: SearchX, texto: "La página que buscas no existe o cambió de lugar." },
  fallo: { selo: ["algo", "falló"] as [string, string], icone: CloudOff, texto: "Tuvimos un problema al cargar esta página. Intenta de nuevo en unos segundos." },
};

interface Props {
  tipo: keyof typeof TIPOS;
  // Tela inteira, com o logo: para quando não há o menu em volta
  sozinha?: boolean;
  // Botão antes do «Ir al inicio» (ex.: tentar de novo)
  acao?: ReactNode;
  codigo?: string; // identifica o erro nos registros do servidor
}

// As telas de erro da plataforma (404 e falha), com a identidade das capas
export function AvisoDeErro({ tipo, sozinha = false, acao, codigo }: Props) {
  const { selo, icone, texto } = TIPOS[tipo];
  return (
    <main className={`flex flex-col items-center justify-center px-4 ${sozinha ? "min-h-dvh gap-6 py-10" : "py-6"}`} style={sozinha ? { backgroundColor: "var(--bg-base)" } : undefined}>
      {sozinha && <Link href="/" aria-label="Ir al inicio"><BrandLogo width={150} /></Link>}
      <EstadoVazio
        selo={selo}
        icone={icone}
        texto={texto}
        acao={
          <div className="flex flex-wrap justify-center gap-2">
            {acao}
            <Link href="/" className={acao ? CLASSE_ACAO_VAZIO : CLASSE_ACAO_PRINCIPAL}><Home className="h-3.5 w-3.5" aria-hidden="true" /> Ir al inicio</Link>
          </div>
        }
      />
      {codigo && <p className="text-xs" style={{ color: "var(--text-muted)" }}>Código del error: {codigo}</p>}
    </main>
  );
}
