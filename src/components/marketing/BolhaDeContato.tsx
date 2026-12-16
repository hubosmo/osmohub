"use client";

import { useState } from "react";
import type { Icon } from "@phosphor-icons/react";
import { EnvelopeSimpleIcon, InstagramLogoIcon, WhatsappLogoIcon } from "@phosphor-icons/react/dist/ssr";
import { EsferaDoRecurso } from "./EsferaDoRecurso";

const ICONES: Record<"whatsapp" | "instagram" | "email", Icon> = {
  whatsapp: WhatsappLogoIcon,
  instagram: InstagramLogoIcon,
  email: EnvelopeSimpleIcon,
};

// Um contato desenhado como elétron do átomo: bolha na cor de destaque que flutua de leve e, com o mouse em cima
// (ou o foco do teclado), fica branca com brilho, como o recurso escolhido no átomo. `atraso` desencontra a flutuação
export function BolhaDeContato({ tipo, nome, href, externo, atraso }: { tipo: keyof typeof ICONES; nome: string; href: string; externo: boolean; atraso: number }) {
  const [ativa, setAtiva] = useState(false);

  return (
    <a
      href={href}
      {...(externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      aria-label={nome}
      onMouseEnter={() => setAtiva(true)}
      onMouseLeave={() => setAtiva(false)}
      onFocus={() => setAtiva(true)}
      onBlur={() => setAtiva(false)}
      className="flex w-20 flex-col items-center gap-2 text-center outline-none"
    >
      <span className="bolha-vazio" style={{ animationDelay: `${atraso}s` }}>
        <EsferaDoRecurso icone={ICONES[tipo]} destacada={ativa} className="h-16 w-16" />
      </span>
      <span className="text-xs font-semibold" style={{ color: ativa ? "var(--text-primary)" : "var(--text-secondary)" }}>{nome}</span>
    </a>
  );
}
