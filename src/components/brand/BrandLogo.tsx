"use client";

import { MARCA_ID } from "@/lib/brand";
import { OsmoLogo } from "./OsmoLogo";
import { OxigenoLogo } from "./OxigenoLogo";

interface BrandLogoProps {
  width?: number;
  className?: string;
  // Cores fixas (ex.: tela de abertura, sempre escura). Sem elas o logo segue o tema
  color?: string;
  accentColor?: string;
  animated?: boolean;
  // Só a Oxígeno usa: nome do nível aberto embaixo do "o₂" (ver OxigenoLogo)
  mostrarNivel?: boolean;
  // Só a Osmo usa: prefixo dos ids do SVG, único por página
  idPrefix?: string;
}

// Logo da marca ativa (lib/brand.ts). Os componentes usam este, nunca OsmoLogo/OxigenoLogo direto.
export function BrandLogo(props: BrandLogoProps) {
  if (MARCA_ID === "oxigeno") {
    // O desenho da Oxígeno ocupa mais a caixa que o da Osmo; 90% da largura deixa o mesmo peso visual
    const { width = 160, className, color, accentColor, animated, mostrarNivel } = props;
    return <OxigenoLogo width={Math.round(width * 0.9)} className={className} color={color} accentColor={accentColor} animated={animated} mostrarNivel={mostrarNivel} />;
  }
  return <OsmoLogo {...props} />;
}
