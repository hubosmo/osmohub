"use client";

import type { CSSProperties } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "@/components/providers/ThemeProvider";
import { MARCA } from "@/lib/brand";

// Fundo fixo do sistema das páginas /dashboard, /cursos e das seções /cuestionarios, /videos, /simulaciones, /plan-de-estudios (Mi plan) /mi-progreso, /mi-cuenta e /planes (por marca, tema e viewport).
// As imagens sobem nítidas; o desfoque é feito aqui, para poder ajustar sem refazer os arquivos.
const DESFOQUE_PX = 6;
const FOLGA_PX = DESFOQUE_PX * 3;
const ROTAS_COM_FUNDO = new Set(["/dashboard", "/cursos"]);

export function DashboardFundo() {
  const pathname = usePathname();
  const { theme } = useTheme();
  const { fundoEscuro, fundoEscuroMobile, fundoClaro, fundoClaroMobile } = MARCA.dashboard;

  const fundoDesktop = theme === "light" ? fundoClaro : fundoEscuro;
  const fundoMobile = (theme === "light" ? fundoClaroMobile : fundoEscuroMobile) ?? fundoDesktop;

  if (!fundoDesktop || (!ROTAS_COM_FUNDO.has(pathname) && !pathname.startsWith("/cuestionarios") && !pathname.startsWith("/videos") && !pathname.startsWith("/simulaciones") && !pathname.startsWith("/plan-de-estudios") && !pathname.startsWith("/mi-progreso") && !pathname.startsWith("/mi-cuenta") && !pathname.startsWith("/planes"))) return null;

  return (
    <div
      aria-hidden="true"
      className="dashboard-fundo fixed -z-10 pointer-events-none"
      style={
        {
          "--dashboard-bg-desktop": `url('${fundoDesktop}')`,
          "--dashboard-bg-mobile": `url('${fundoMobile}')`,
          filter: `blur(${DESFOQUE_PX}px)`,
        } as CSSProperties
      }
    >
      <style>{`
        .dashboard-fundo {
          /* Maior que a tela: sem a folga, o desfoque deixa as bordas esmaecidas. Altura presa à tela «grande» (lvh) e
             ancorado embaixo: no celular a barra do navegador some ao rolar, e o topo da área visível sobe junto com ela */
          bottom: -${FOLGA_PX}px;
          left: -${FOLGA_PX}px;
          right: -${FOLGA_PX}px;
          height: calc(100vh + ${2 * FOLGA_PX}px);
          height: calc(100lvh + ${2 * FOLGA_PX}px);
          background-image: var(--dashboard-bg-desktop);
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
        }
        @media (max-width: 767px) {
          .dashboard-fundo {
            background-image: var(--dashboard-bg-mobile);
          }
        }
      `}</style>
    </div>
  );
}
