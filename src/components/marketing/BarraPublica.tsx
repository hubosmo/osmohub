import Link from "next/link";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { MARCA } from "@/lib/brand";

// Barra do site público: marca à esquerda, acesso à direita
export function BarraPublica() {
  return (
    <header className="sticky top-0 z-20 border-b border-[var(--border)]" style={VIDRO_FOSCO}>
      <div className="mx-auto flex h-16 max-w-6xl 2xl:max-w-[84rem] items-center justify-between gap-3 px-4 lg:px-8">
        <BrandLogo width={120} animated />
        <nav aria-label="Acceso" className="flex items-center gap-1.5 sm:gap-3">
          {MARCA.portada.disciplinas && (
            <a href="#contenido" className="canto-pilula hidden rounded-lg px-3 py-2 text-sm font-semibold transition-opacity hover:opacity-70 sm:inline-block" style={{ color: "var(--text-primary)" }}>
              Contenido
            </a>
          )}
          {MARCA.portada.precos && (
            <a href="#precios" className="canto-pilula hidden rounded-lg px-3 py-2 text-sm font-semibold transition-opacity hover:opacity-70 sm:inline-block" style={{ color: "var(--text-primary)" }}>
              Precios
            </a>
          )}
          {MARCA.portada.perguntas && (
            <a href="#preguntas" className="canto-pilula hidden rounded-lg px-3 py-2 text-sm font-semibold transition-opacity hover:opacity-70 md:inline-block" style={{ color: "var(--text-primary)" }}>
              Preguntas
            </a>
          )}
          <ThemeToggle />
          <Link href="/login" className="canto-pilula rounded-lg px-3 py-2 text-sm font-semibold transition-opacity hover:opacity-70" style={{ color: "var(--text-primary)" }}>
            Ingresar
          </Link>
          <Link href="/cadastro" className="btn-capa hidden rounded-lg px-4 py-2 text-sm font-semibold text-white sm:inline-block" style={{ backgroundColor: "var(--accent)" }}>
            Probá gratis
          </Link>
        </nav>
      </div>
    </header>
  );
}
