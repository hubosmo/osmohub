import type { CSSProperties } from "react";
import { MARCA } from "@/lib/brand";

// Fundo da página inicial: a arte do login, quase nítida (a do sistema é mais escura, para não disputar com o conteúdo).
// Troca por tema e por largura só com CSS (.fundo-publico em globals.css)
export function FundoPublico() {
  const { fundoEscuro, fundoEscuroMobile, fundoClaro, fundoClaroMobile } = MARCA.login;
  const url = (imagem: string | null) => (imagem ? `url('${imagem}')` : "none");

  return (
    <div
      aria-hidden="true"
      className="fundo-publico fundo-desfocado pointer-events-none fixed -z-10"
      style={{
        "--fundo-escuro": url(fundoEscuro),
        "--fundo-escuro-mobile": url(fundoEscuroMobile),
        "--fundo-claro": url(fundoClaro),
        "--fundo-claro-mobile": url(fundoClaroMobile ?? fundoClaro),
      } as CSSProperties}
    />
  );
}
