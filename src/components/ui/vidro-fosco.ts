import type { CSSProperties } from "react";

// Vidro fosco: fundo do tema semitransparente com desfoque do que está atrás. Usado na faixa de boas-vindas do
// dashboard, no menu lateral do celular e nas barras de navegação (breadcrumb) das telas do aluno.
export const VIDRO_FOSCO: CSSProperties = {
  backgroundColor: "color-mix(in srgb, var(--bg-elevated) 55%, transparent)",
  backdropFilter: "blur(12px)",
  WebkitBackdropFilter: "blur(12px)",
};

// Janelas (popups): vidro mais opaco que o dos cards, porque atrás há o véu escuro da janela e no tema claro o texto
// precisa continuar legível
// Janela no celular e no tablet: sem desfoque do que está atrás (pesa na GPU enquanto o painel anima), só mais opaca
export const VIDRO_JANELA_LEVE: CSSProperties = {
  backgroundColor: "color-mix(in srgb, var(--bg-elevated) 97%, transparent)",
};

export const VIDRO_FOSCO_JANELA: CSSProperties = {
  ...VIDRO_FOSCO,
  backgroundColor: "color-mix(in srgb, var(--bg-elevated) 80%, transparent)",
};
