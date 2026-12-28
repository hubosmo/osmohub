"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { VIDRO_FOSCO } from "@/components/ui/vidro-fosco";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { MARCA } from "@/lib/brand";
import { OrbitalDecor } from "@/components/brand/OrbitalDecor";
import { useAuthTheme } from "./useAuthTheme";
import { AuthReflexo } from "./AuthReflexo";
import { LinhaAtomo, OxigenoOndas } from "@/components/brand/OxigenoDecor";

interface AuthShellProps {
  // Prefixo dos ids do SVG do logo; precisa ser único por página
  logoId: string;
  animatedLogo?: boolean;
  // "start" alinha o conteúdo ao topo no mobile (formulários longos)
  alignContent?: "center" | "start";
  children: React.ReactNode;
}

export function AuthShell({ logoId, animatedLogo = false, alignContent = "center", children }: AuthShellProps) {
  const { isDark, dividerColor, textSub, textFaded } = useAuthTheme();

  // Fundos da marca (lib/brand.ts). Sem fundo para o tema claro, fica só a cor de fundo do tema
  const { login } = MARCA;
  const imagem = (url: string | null) => (url ? `url('${url}')` : "none");
  const bgDesktop = imagem(isDark ? login.fundoEscuro : login.fundoClaro);
  const bgMobile  = imagem(isDark ? login.fundoEscuroMobile : login.fundoClaroMobile);
  // Véu translúcido sobre o fundo: na tela inteira ou só atrás do formulário, conforme a marca
  // Osmo: véu só atrás do formulário + escurecimento radial atrás do logo (metade esquerda).
  // Tela inteira (Oxígeno): uma camada só, uniforme, na cor --auth-veu da marca (sem a emenda no meio da tela).
  const veu = { backdropFilter: "blur(2px)", backgroundColor: isDark ? "rgba(0,10,30,0.35)" : "rgba(255,255,255,0.30)" };
  const veuInteiro = { backgroundColor: "var(--auth-veu)" };

  return (
    <div className="relative flex min-h-screen overflow-hidden">
      {/* ── BACKGROUNDS ── */}
      {/* Mobile */}
      <div className="fundo-desfocado absolute lg:hidden" style={{ backgroundImage: bgMobile, backgroundSize: "cover", backgroundPosition: "center top" }} />
      {/* Com o véu na tela inteira este degradê somaria uma segunda camada e apagaria a imagem no celular */}
      {!login.veuTelaInteira && <div className="absolute inset-0 lg:hidden pointer-events-none" style={{
        background: isDark
          ? "linear-gradient(to bottom, rgba(0,10,30,0.35) 0%, rgba(0,10,30,0.60) 50%, rgba(0,10,30,0.75) 100%)"
          : "linear-gradient(to bottom, rgba(230,240,255,0.35) 0%, rgba(230,240,255,0.60) 50%, rgba(230,240,255,0.78) 100%)",
      }} />}
      {/* Desktop */}
      <div className="fundo-desfocado absolute hidden lg:block" style={{ backgroundImage: bgDesktop, backgroundSize: "cover", backgroundPosition: "center" }} />
      {login.veuTelaInteira && <div className="absolute inset-0 pointer-events-none" style={veuInteiro} />}

      {/* ── REFLEXO: faixa de luz em diagonal; desce ao abrir e alterna de posição a cada troca de tela ── */}
      <AuthReflexo />

      {/* ── DECORAÇÕES DE CANTO ── */}
      {login.decoracao === "oxigeno" && <OxigenoOndas />}
      {login.decoracao === "orbital" && (
        <>
          <div className="absolute -top-20 -right-20 pointer-events-none">
            <OrbitalDecor size={340} opacity={0.13} />
          </div>
          <div className="absolute -bottom-24 -left-24 pointer-events-none">
            <OrbitalDecor size={400} opacity={0.10} />
          </div>
        </>
      )}

      {/* ── VOLTAR À PÁGINA INICIAL (pública): sem isto, quem chega ao login não tinha como ir ao site ── */}
      <Link
        href="/"
        data-som="clique"
        className="absolute top-4 left-4 z-10 inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border)] px-3 text-xs font-semibold transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
        style={{ ...VIDRO_FOSCO, color: textSub }}
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Inicio
      </Link>

      {/* ── TOGGLE DE TEMA ── */}
      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle />
      </div>

      {/* ── PAINEL ESQUERDO: LOGO (desktop) ── */}
      <div className="relative hidden lg:flex lg:w-1/2 flex-col items-center justify-center px-16 gap-5">
        {/* Gradient overlay para destacar o logo (só com o véu na metade; no véu inteiro ele criaria a emenda) */}
        {!login.veuTelaInteira && <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: isDark
              ? "radial-gradient(ellipse 110% 85% at 50% 55%, rgba(0,10,35,0.82) 0%, rgba(0,10,35,0.55) 55%, transparent 85%)"
              : "radial-gradient(ellipse 110% 85% at 50% 55%, rgba(230,240,255,0.85) 0%, rgba(230,240,255,0.55) 55%, transparent 85%)",
          }}
        />}
        <div className="relative z-10 flex flex-col items-center gap-5">
          <Link href="/" aria-label={`Ir al inicio de ${MARCA.nome}`}>
            <BrandLogo width={400} idPrefix={`${logoId}-left`} animated={animatedLogo} />
          </Link>
          {login.decoracao === "oxigeno" && <LinhaAtomo atraso={animatedLogo ? 1.9 : 0.2} />}
          <p
            className="tracking-[0.35em] text-xs font-semibold uppercase"
            style={{ color: textSub }}
          >
            {MARCA.slogan}
          </p>
        </div>
      </div>

      {/* ── DIVISOR CENTRAL ── */}
      <div
        className="relative hidden lg:block w-px flex-shrink-0 my-16"
        style={{
          background: `linear-gradient(to bottom, transparent, ${dividerColor} 20%, ${dividerColor} 80%, transparent)`,
        }}
      />

      {/* ── PAINEL DIREITO ── (relative: precisa ficar acima do véu e do reflexo, que são absolute) */}
      <div
        className="relative flex w-full lg:w-1/2 flex-col items-center px-6 overflow-y-auto"
        style={login.veuTelaInteira ? undefined : veu}
      >

        {/* Logo mobile — pt-16 garante espaço acima do ThemeToggle (top-4 ≈ 52px) */}
        <div className="lg:hidden w-full flex flex-col items-center gap-2 pt-16 pb-5">
          <Link href="/" aria-label={`Ir al inicio de ${MARCA.nome}`}>
            <BrandLogo width={160} idPrefix={`${logoId}-mobile`} animated={animatedLogo} />
          </Link>
          {login.decoracao === "oxigeno" && <LinhaAtomo largura={240} atraso={animatedLogo ? 1.9 : 0.2} />}
        </div>

        {/* Conteúdo — flex-1 ocupa o espaço disponível e centraliza verticalmente */}
        <div className={`flex-1 flex ${alignContent === "start" ? "items-start lg:items-center" : "items-center"} w-full py-4 lg:py-10`}>
          {children}
        </div>

        {/* Tagline rodapé */}
        <p
          className="tracking-[0.08em] lg:tracking-[0.25em] text-[10px] lg:text-xs font-semibold uppercase pb-6 pt-2 text-center whitespace-nowrap"
          style={{ color: textFaded }}
        >
          {login.rodape}
        </p>
      </div>
    </div>
  );
}
