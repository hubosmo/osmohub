"use client";

import type { CSSProperties } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "@/components/providers/ThemeProvider";
import { MARCA } from "@/lib/brand";

// Fundo fixo do sistema exclusivo das páginas /dashboard e /cursos (por marca, tema e viewport).
const ROTAS_COM_FUNDO = new Set(["/dashboard", "/cursos"]);

export function DashboardFundo() {
  const pathname = usePathname();
  const { theme } = useTheme();
  const { fundoEscuro, fundoEscuroMobile, fundoClaro, fundoClaroMobile } = MARCA.dashboard;

  const fundoDesktop = theme === "light" ? fundoClaro : fundoEscuro;
  const fundoMobile = (theme === "light" ? fundoClaroMobile : fundoEscuroMobile) ?? fundoDesktop;

  if (!fundoDesktop || !ROTAS_COM_FUNDO.has(pathname)) return null;

  return (
    <div
      aria-hidden="true"
      className="dashboard-fundo fixed inset-0 -z-10 pointer-events-none"
      style={
        {
          "--dashboard-bg-desktop": `url('${fundoDesktop}')`,
          "--dashboard-bg-mobile": `url('${fundoMobile}')`,
        } as CSSProperties
      }
    >
      <style>{`
        .dashboard-fundo {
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
